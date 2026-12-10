package cl.bequianbuster.gestion.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import cl.bequianbuster.gestion.dto.VideojuegoRequest;
import cl.bequianbuster.gestion.error.ResourceNotFoundException;
import cl.bequianbuster.gestion.error.SolicitudInvalidaException;
import cl.bequianbuster.gestion.model.Videojuego;
import cl.bequianbuster.gestion.orden.OrdenPorFecha;
import cl.bequianbuster.gestion.orden.OrdenPorPrecio;
import cl.bequianbuster.gestion.orden.OrdenPorTitulo;
import cl.bequianbuster.gestion.orden.SelectorOrden;
import cl.bequianbuster.gestion.repository.VideojuegoRepository;

/** Reglas de negocio de la administración de productos (ms-gestion). */
@ExtendWith(MockitoExtension.class)
class VideojuegoServiceTest {

    @Mock
    private VideojuegoRepository repositorio;

    private VideojuegoService servicio;

    @BeforeEach
    void preparar() {
        SelectorOrden selector = new SelectorOrden(
            List.of(new OrdenPorTitulo(), new OrdenPorPrecio(), new OrdenPorFecha()));
        servicio = new VideojuegoService(repositorio, selector);
    }

    @Test
    @DisplayName("Listar sin orden devuelve el catálogo tal como viene de Oracle")
    void listarSinOrden() {
        List<Videojuego> catalogo = List.of(juego(1L, "Zelda", "49990", 5), juego(2L, "Hades", "14990", 30));
        when(repositorio.findAll()).thenReturn(catalogo);

        assertThat(servicio.listar(null)).isEqualTo(catalogo);
        assertThat(servicio.listar("  ")).isEqualTo(catalogo);
    }

    @Test
    @DisplayName("Listar con orden delega en la estrategia (Strategy)")
    void listarOrdenadoPorPrecio() {
        Videojuego zelda = juego(1L, "Zelda", "49990", 5);
        Videojuego hades = juego(2L, "Hades", "14990", 30);
        when(repositorio.findAll()).thenReturn(List.of(zelda, hades));

        assertThat(servicio.listar("precio")).containsExactly(hades, zelda);
    }

    @Test
    @DisplayName("Listar con un orden inválido se rechaza (400)")
    void listarOrdenInvalido() {
        when(repositorio.findAll()).thenReturn(List.of());

        assertThatThrownBy(() -> servicio.listar("color"))
            .isInstanceOf(SolicitudInvalidaException.class);
    }

    @Test
    @DisplayName("Buscar un id inexistente lanza 404")
    void buscarInexistente() {
        when(repositorio.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.buscarPorId(99L))
            .isInstanceOf(ResourceNotFoundException.class)
            .hasMessageContaining("99");
    }

    @Test
    @DisplayName("Crear limpia los textos y guarda la imagen vacía como null")
    void crearLimpiaDatos() {
        when(repositorio.save(any(Videojuego.class))).thenAnswer(inv -> {
            Videojuego v = inv.getArgument(0);
            v.setId(61L);                 // Oracle asigna el id
            return v;
        });

        Videojuego creado = servicio.crear(solicitud("  Hades  ", "14990", 30, "   "));

        ArgumentCaptor<Videojuego> guardado = ArgumentCaptor.forClass(Videojuego.class);
        verify(repositorio).save(guardado.capture());
        assertThat(guardado.getValue().getTitulo()).isEqualTo("Hades");
        assertThat(guardado.getValue().getImagen()).isNull();
        assertThat(creado.getId()).isEqualTo(61L);
    }

    @Test
    @DisplayName("Actualizar modifica precio y stock y conserva el id")
    void actualizarPrecioYStock() {
        Videojuego actual = juego(7L, "Hades", "14990", 30);
        when(repositorio.findById(7L)).thenReturn(Optional.of(actual));
        when(repositorio.save(any(Videojuego.class))).thenAnswer(inv -> inv.getArgument(0));

        Videojuego actualizado = servicio.actualizar(7L, solicitud("Hades", "9990", 50, "covers/pc_hades.jpg"));

        assertThat(actualizado.getId()).isEqualTo(7L);
        assertThat(actualizado.getPrecio()).isEqualByComparingTo("9990");
        assertThat(actualizado.getStock()).isEqualTo(50);
        assertThat(actualizado.getImagen()).isEqualTo("covers/pc_hades.jpg");
    }

    @Test
    @DisplayName("Actualizar un id inexistente lanza 404 y no guarda nada")
    void actualizarInexistente() {
        when(repositorio.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.actualizar(99L, solicitud("Hades", "9990", 50, null)))
            .isInstanceOf(ResourceNotFoundException.class);
        verify(repositorio, never()).save(any());
    }

    @Test
    @DisplayName("Eliminar borra exactamente el registro encontrado")
    void eliminarExistente() {
        Videojuego actual = juego(7L, "Hades", "14990", 30);
        when(repositorio.findById(7L)).thenReturn(Optional.of(actual));

        servicio.eliminar(7L);

        verify(repositorio).delete(actual);
    }

    @Test
    @DisplayName("Eliminar un id inexistente lanza 404 y no borra nada")
    void eliminarInexistente() {
        when(repositorio.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.eliminar(99L))
            .isInstanceOf(ResourceNotFoundException.class);
        verify(repositorio, never()).delete(any());
    }

    private static Videojuego juego(Long id, String titulo, String precio, int stock) {
        return new Videojuego(id, titulo, "Estudio", LocalDate.of(2020, 1, 1), "PC", "Acción",
            "Descripción", new BigDecimal(precio), stock, null);
    }

    private static VideojuegoRequest solicitud(String titulo, String precio, int stock, String imagen) {
        return new VideojuegoRequest(titulo, "Supergiant Games", LocalDate.of(2020, 9, 17), "PC",
            " Roguelike ", "Zagreus escapa del inframundo", new BigDecimal(precio), stock, imagen);
    }
}