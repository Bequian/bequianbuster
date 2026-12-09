package cl.bequianbuster.gestion.orden;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import cl.bequianbuster.gestion.error.SolicitudInvalidaException;
import cl.bequianbuster.gestion.model.Videojuego;

/** Pruebas del patrón Strategy: cada clave entrega su criterio de orden. */
class SelectorOrdenTest {

    private SelectorOrden selector;

    private final Videojuego zelda = juego(1L, "zelda", "49990", LocalDate.of(2017, 3, 3));
    private final Videojuego elden = juego(2L, "Elden Ring", "39990", LocalDate.of(2022, 2, 25));
    private final Videojuego hades = juego(3L, "Hades", "14990", LocalDate.of(2020, 9, 17));
    private final List<Videojuego> catalogo = List.of(zelda, elden, hades);

    @BeforeEach
    void preparar() {
        // Las mismas estrategias que Spring inyecta en la aplicación
        selector = new SelectorOrden(List.of(new OrdenPorTitulo(), new OrdenPorPrecio(), new OrdenPorFecha()));
    }

    @Test
    @DisplayName("titulo: orden alfabético sin distinguir mayúsculas")
    void ordenPorTitulo() {
        assertThat(selector.obtener("titulo").ordenar(catalogo))
            .extracting(Videojuego::getTitulo)
            .containsExactly("Elden Ring", "Hades", "zelda");
    }

    @Test
    @DisplayName("precio: del más barato al más caro")
    void ordenPorPrecio() {
        assertThat(selector.obtener("precio").ordenar(catalogo))
            .containsExactly(hades, elden, zelda);
    }

    @Test
    @DisplayName("fecha: lanzamientos más recientes primero")
    void ordenPorFecha() {
        assertThat(selector.obtener("fecha").ordenar(catalogo))
            .containsExactly(elden, hades, zelda);
    }

    @Test
    @DisplayName("La clave admite mayúsculas y espacios")
    void claveNormalizada() {
        assertThat(selector.obtener("  PRECIO ")).isInstanceOf(OrdenPorPrecio.class);
    }

    @Test
    @DisplayName("Ordenar no modifica la lista original")
    void noModificaOriginal() {
        selector.obtener("precio").ordenar(catalogo);
        assertThat(catalogo).containsExactly(zelda, elden, hades);
    }

    @Test
    @DisplayName("Un orden inexistente se rechaza indicando los valores permitidos")
    void ordenInvalido() {
        assertThatThrownBy(() -> selector.obtener("color"))
            .isInstanceOf(SolicitudInvalidaException.class)
            .hasMessageContaining("Orden no válido: 'color'")
            .hasMessageContaining("fecha, precio, titulo");
    }

    private static Videojuego juego(Long id, String titulo, String precio, LocalDate fecha) {
        return new Videojuego(id, titulo, "Estudio", fecha, "PC", "Acción",
            "Descripción", new BigDecimal(precio), 10, null);
    }
}