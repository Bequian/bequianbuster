package com.example.ms_videojuegos.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

/** Gestión de pedidos: compra con descuento de stock e historial de compras. */
@Service
public class PedidoService {

    private static final Logger log = LoggerFactory.getLogger(PedidoService.class);

    private final VideojuegoRepository videojuegos;
    private final PedidoRepository pedidos;

    public PedidoService(VideojuegoRepository videojuegos, PedidoRepository pedidos) {
        this.videojuegos = videojuegos;
        this.pedidos = pedidos;
    }

    /**
     * Registra una compra: valida el stock, lo descuenta y guarda el pedido con su detalle.
     * Todo ocurre en una sola transacción: si un producto no existe o no tiene stock,
     * no se descuenta ninguno y no se guarda el pedido (todo o nada).
     */
    @Transactional
    public Pedido comprar(CompraRequest compra, String usuario) {
        DespachoRequest despacho = compra.despacho();

        Pedido pedido = new Pedido();
        pedido.setUsuario(usuario);
        pedido.setFecha(LocalDateTime.now());
        pedido.setNombreDespacho(despacho.nombre().trim());
        pedido.setDireccion(despacho.direccion().trim());
        pedido.setComuna(despacho.comuna().trim());
        pedido.setTelefono(despacho.telefono().trim());

        List<Videojuego> actualizados = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (ItemCompra item : compra.items()) {
            Videojuego videojuego = videojuegos.findById(item.id())
                .orElseThrow(() -> new ResourceNotFoundException("Videojuego no encontrado con id: " + item.id()));

            if (videojuego.getStock() < item.cantidad()) {
                throw new StockInsuficienteException(
                    "Stock insuficiente para \"" + videojuego.getTitulo() + "\": disponible "
                    + videojuego.getStock() + ", solicitado " + item.cantidad());
            }

            videojuego.setStock(videojuego.getStock() - item.cantidad());
            actualizados.add(videojuego);

            DetallePedido detalle = new DetallePedido(
                videojuego.getId(), videojuego.getTitulo(), item.cantidad(), videojuego.getPrecio());
            pedido.agregarDetalle(detalle);
            total = total.add(detalle.subtotal());
        }

        pedido.setTotal(total);
        videojuegos.saveAll(actualizados);
        Pedido guardado = pedidos.save(pedido);

        log.info("Pedido {} registrado para {}: {} producto(s), total {}",
            guardado.getId(), usuario, guardado.getDetalles().size(), total);
        return guardado;
    }

    /** Historial de compras de un cliente. */
    @Transactional(readOnly = true)
    public List<Pedido> pedidosDe(String usuario) {
        return pedidos.findByUsuarioOrderByFechaDesc(usuario);
    }

    /** Todos los pedidos de la tienda (administrador). */
    @Transactional(readOnly = true)
    public List<Pedido> todos() {
        return pedidos.findAllByOrderByFechaDesc();
    }
}