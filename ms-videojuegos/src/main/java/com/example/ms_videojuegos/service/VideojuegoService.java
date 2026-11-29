package com.example.ms_videojuegos.service;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ms_videojuegos.error.ResourceNotFoundException;

import com.example.ms_videojuegos.model.Videojuego;
import com.example.ms_videojuegos.repository.VideojuegoRepository;

import java.util.ArrayList;

import com.example.ms_videojuegos.dto.CompraRequest;
import com.example.ms_videojuegos.dto.ItemCompra;
import com.example.ms_videojuegos.error.StockInsuficienteException;

/**
 * Lógica de la tienda: consulta del catálogo y compra con descuento de stock.
 */
@Service
public class VideojuegoService {

    /**
     * Logger para la clase VideojuegoService.
     */
    private static final Logger log = LoggerFactory.getLogger(VideojuegoService.class);

    /**
     * Repositorio de videojuegos.
     */
    private final VideojuegoRepository videojuegoRepository;

    /**
     * Constructor de la clase VideojuegoService.
     * @param videojuegoRepository Repositorio de videojuegos.
     */
    public VideojuegoService(VideojuegoRepository videojuegoRepository) {
        this.videojuegoRepository = videojuegoRepository;
    }
    
    /**
     * Lista todos los videojuegos.
     * @return Lista de videojuegos.
     */
    @Transactional(readOnly = true)
    public List<Videojuego> listar() {
        return videojuegoRepository.findAll();
    }

    /**
     * Busca videojuegos según los filtros proporcionados. Si un filtro es null o vacío, no se aplica.
     * @param titulo Título del videojuego a buscar.
     * @param plataforma Plataforma del videojuego a buscar.
     * @param genero Género del videojuego a buscar.
     * @return Lista de videojuegos que cumplen con los filtros.
     */
    @Transactional(readOnly = true)
    public List<Videojuego> buscar(String titulo, String plataforma, String genero) {
        return videojuegoRepository.buscar(vacioANull(titulo), vacioANull(plataforma), vacioANull(genero));
    }

    /** Convierte "" o "   " en null para que el filtro no se aplique. */
    private String vacioANull(String valor) {
        return (valor == null || valor.isBlank()) ? null : valor.trim();
    }

    /**
     * Busca un videojuego por su ID.
     * @param id ID del videojuego.
     * @return Videojuego encontrado.
     * @throws ResourceNotFoundException Si no se encuentra el videojuego.
     */
    @Transactional(readOnly = true)
    public Videojuego buscarPorId(Long id) {
        return videojuegoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Videojuego no encontrado con id: " + id));
    }


    /**
    * Registra una compra descontando el stock de cada videojuego.
    * Es transaccional: si un producto no tiene stock suficiente,
    * se lanza una excepción y se revierte TODA la compra.
    */
    @Transactional
    public List<Videojuego> comprar(CompraRequest compra) {
        List<Videojuego> actualizados = new ArrayList<>();

        for (ItemCompra item : compra.items()) {
            Videojuego videojuego = buscarPorId(item.id());

            if (videojuego.getStock() < item.cantidad()) {
                throw new StockInsuficienteException(
                    "Stock insuficiente para \"" + videojuego.getTitulo() + "\": disponible "
                    + videojuego.getStock() + ", solicitado " + item.cantidad());
            }

            videojuego.setStock(videojuego.getStock() - item.cantidad());
            actualizados.add(videojuego);
        }

        List<Videojuego> guardados = videojuegoRepository.saveAll(actualizados);
        log.info("Compra registrada: {} producto(s)", guardados.size());
        return guardados;
    }
    
}
