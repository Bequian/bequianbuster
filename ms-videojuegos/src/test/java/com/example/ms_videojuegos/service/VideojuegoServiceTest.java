package com.example.ms_videojuegos.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.ms_videojuegos.error.ResourceNotFoundException;
import com.example.ms_videojuegos.model.Videojuego;
import com.example.ms_videojuegos.repository.VideojuegoRepository;

/**
 * Pruebas unitarias de la lógica de negocio del catálogo.
 * El repositorio es un mock de Mockito: no se usa Oracle.
 */
@ExtendWith(MockitoExtension.class)
class VideojuegoServiceTest {

    @Mock
    private VideojuegoRepository repositorio;

    private VideojuegoService servicio;

    @BeforeEach
    void preparar() {
        servicio = new VideojuegoService(repositorio);
    }

    // ---------- Búsquedas ----------

    @Test
    @DisplayName("Buscar un ID inexistente lanza ResourceNotFoundException")
    void buscarInexistente() {
        when(repositorio.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> servicio.buscarPorId(99L))
            .isInstanceOf(ResourceNotFoundException.class)
            .hasMessageContaining("99");
    }

    @Test
    @DisplayName("La búsqueda convierte filtros vacíos en null y recorta espacios")
    void buscarNormalizaFiltros() {
        servicio.buscar("   ", " PC ", "");

        verify(repositorio).buscar(null, "PC", null);
    }

    // ---------- Actualizar y eliminar ----------


    // ---------- Compra ----------

    

    // ---------- Datos de prueba ----------

    private static Videojuego videojuego(Long id, String titulo, int stock) {
        Videojuego v = new Videojuego();
        v.setId(id);
        v.setTitulo(titulo);
        v.setPrecio(new BigDecimal("19990"));
        v.setStock(stock);
        return v;
    }

}