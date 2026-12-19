package com.example.ms_videojuegos.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.ms_videojuegos.dto.CompraRequest;
import com.example.ms_videojuegos.dto.DespachoRequest;
import com.example.ms_videojuegos.dto.ItemCompra;
import com.example.ms_videojuegos.error.ResourceNotFoundException;
import com.example.ms_videojuegos.error.StockInsuficienteException;
import com.example.ms_videojuegos.model.DetallePedido;
import com.example.ms_videojuegos.model.Pedido;
import com.example.ms_videojuegos.model.Videojuego;
import com.example.ms_videojuegos.repository.PedidoRepository;
import com.example.ms_videojuegos.repository.VideojuegoRepository;

/** Reglas de negocio de los pedidos. Los repositorios son mocks: no se usa Oracle. */
@ExtendWith(MockitoExtension.class)
class PedidoServiceTest {

    @Mock
    private VideojuegoRepository videojuegos;

    @Mock
    private PedidoRepository pedidos;

    private PedidoService servicio;

    private final DespachoRequest despacho =
        new DespachoRequest("  Cliente Prueba ", " Calle Falsa 123 ", "Santiago", "+56912345678");

    @BeforeEach
    void preparar() {
        servicio = new PedidoService(videojuegos, pedidos);
    }

    @Test
    @DisplayName("Comprar descuenta el stock y registra el pedido con su detalle y total")
    void comprarRegistraPedido() {
        Videojuego witcher = videojuego(1L, "The Witcher 3", "19990", 35);
        Videojuego terraria = videojuego(9L, "Terraria", "4990", 50);
        when(videojuegos.findById(1L)).thenReturn(Optional.of(witcher));
        when(videojuegos.findById(9L)).thenReturn(Optional.of(terraria));
        when(pedidos.save(any(Pedido.class))).thenAnswer(inv -> {
            Pedido p = inv.getArgument(0);
            p.setId(100L);                       // Oracle asigna el número de pedido
            return p;
        });

        Pedido pedido = servicio.comprar(
            new CompraRequest(List.of(new ItemCompra(1L, 2), new ItemCompra(9L, 5)), despacho), "cliente1");

        // Stock descontado y guardado
        assertThat(witcher.getStock()).isEqualTo(33);
        assertThat(terraria.getStock()).isEqualTo(45);
        verify(videojuegos).saveAll(List.of(witcher, terraria));

        // Pedido registrado: 2 × 19.990 + 5 × 4.990 = 64.930
        assertThat(pedido.getId()).isEqualTo(100L);
        assertThat(pedido.getUsuario()).isEqualTo("cliente1");
        assertThat(pedido.getTotal()).isEqualByComparingTo("64930");
        assertThat(pedido.getNombreDespacho()).isEqualTo("Cliente Prueba");
        assertThat(pedido.getDireccion()).isEqualTo("Calle Falsa 123");
        assertThat(pedido.getFecha()).isNotNull();
        assertThat(pedido.getDetalles())
            .extracting(DetallePedido::getTitulo, DetallePedido::getCantidad)
            .containsExactly(
                org.assertj.core.groups.Tuple.tuple("The Witcher 3", 2),
                org.assertj.core.groups.Tuple.tuple("Terraria", 5));
        assertThat(pedido.getDetalles().get(0).getPrecioUnitario()).isEqualByComparingTo("19990");
        assertThat(pedido.getDetalles().get(0).getPedido()).isSameAs(pedido);
    }

    @Test
    @DisplayName("Comprar más que el stock disponible no descuenta ni registra el pedido")
    void comprarSinStock() {
        when(videojuegos.findById(1L)).thenReturn(Optional.of(videojuego(1L, "The Witcher 3", "19990", 3)));

        assertThatThrownBy(() -> servicio.comprar(
                new CompraRequest(List.of(new ItemCompra(1L, 5)), despacho), "cliente1"))
            .isInstanceOf(StockInsuficienteException.class)
            .hasMessageContaining("disponible 3")
            .hasMessageContaining("solicitado 5");

        verify(videojuegos, never()).saveAll(any());
        verify(pedidos, never()).save(any());
    }

    @Test
    @DisplayName("Compra todo o nada: si un producto falla, no se guarda stock ni pedido")
    void comprarTodoONada() {
        when(videojuegos.findById(1L)).thenReturn(Optional.of(videojuego(1L, "The Witcher 3", "19990", 35)));
        when(videojuegos.findById(2L)).thenReturn(Optional.of(videojuego(2L, "Elden Ring", "39990", 1)));

        assertThatThrownBy(() -> servicio.comprar(new CompraRequest(List.of(
                new ItemCompra(1L, 1),          // este sí tiene stock
                new ItemCompra(2L, 10)), despacho), "cliente1"))   // este no
            .isInstanceOf(StockInsuficienteException.class);

        verify(videojuegos, never()).saveAll(any());
        verify(pedidos, never()).save(any());
    }

    @Test
    @DisplayName("Comprar un producto inexistente responde 404 y no registra nada")
    void comprarProductoInexistente() {
        when(videojuegos.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.comprar(
                new CompraRequest(List.of(new ItemCompra(99L, 1)), despacho), "cliente1"))
            .isInstanceOf(ResourceNotFoundException.class)
            .hasMessageContaining("99");

        verify(pedidos, never()).save(any());
    }

    @Test
    @DisplayName("Un cliente consulta solo sus propios pedidos")
    void pedidosDelCliente() {
        Pedido propio = new Pedido();
        propio.setUsuario("cliente1");
        when(pedidos.findByUsuarioOrderByFechaDesc("cliente1")).thenReturn(List.of(propio));

        assertThat(servicio.pedidosDe("cliente1")).containsExactly(propio);
    }

    @Test
    @DisplayName("El administrador consulta todos los pedidos")
    void todosLosPedidos() {
        Pedido a = new Pedido();
        Pedido b = new Pedido();
        when(pedidos.findAllByOrderByFechaDesc()).thenReturn(List.of(a, b));

        assertThat(servicio.todos()).containsExactly(a, b);
    }

    private static Videojuego videojuego(Long id, String titulo, String precio, int stock) {
        Videojuego v = new Videojuego();
        v.setId(id);
        v.setTitulo(titulo);
        v.setPrecio(new BigDecimal(precio));
        v.setStock(stock);
        return v;
    }
}