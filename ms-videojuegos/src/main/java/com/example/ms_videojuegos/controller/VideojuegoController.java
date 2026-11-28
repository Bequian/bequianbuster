package com.example.ms_videojuegos.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.example.ms_videojuegos.dto.VideojuegoResponse;
import com.example.ms_videojuegos.dto.CompraRequest;
import com.example.ms_videojuegos.service.VideojuegoService;

/**
 * API REST de la tienda: catálogo público, búsqueda y compra.
 * La administración de productos (crear, editar, eliminar) está en ms-gestion.
 */
@RestController 
@RequestMapping ("/videojuego")
public class VideojuegoController {

    /**
     * Servicio de videojuegos utilizado por el controlador.
     * VideojuegoService proporciona la lógica de negocio para gestionar los videojuegos.
     */
    private final VideojuegoService videojuegoService;

    /**
     * Constructor del controlador de videojuegos.
     * @param videojuegoService El servicio de videojuegos que será utilizado por el controlador.
     */
    public VideojuegoController(VideojuegoService videojuegoService) {
        this.videojuegoService = videojuegoService;
    }

    /**
     * Lista todos los videojuegos disponibles.
     * @return Una lista de respuestas de videojuegos.
     */
    @GetMapping
    public List<VideojuegoResponse> listar() {
        return videojuegoService.listar().stream()
            .map(VideojuegoResponse::de)
            .toList();
    }

    /**
     * Busca un videojuego por su ID.
     * @param id El ID del videojuego a buscar.
     * @return La respuesta del videojuego correspondiente al ID proporcionado.
     */
    @GetMapping("/{id}")
    public VideojuegoResponse buscarPorId(@PathVariable ("id") Long id) {
        return VideojuegoResponse.de(videojuegoService.buscarPorId(id));
    }

    /**
     * Busca videojuegos por título (parcial), plataforma y/o género.
     * Todos los parámetros son opcionales.
     * Ej: GET /videojuego/buscar?titulo=witcher&plataforma=PC
     */
    @GetMapping("/buscar")
    public List<VideojuegoResponse> buscar(
            @RequestParam(name = "titulo", required = false) String titulo,
            @RequestParam(name = "plataforma", required = false) String plataforma,
            @RequestParam(name = "genero", required = false) String genero) {

        return videojuegoService.buscar(titulo, plataforma, genero).stream()
            .map(VideojuegoResponse::de)
            .toList();
    }
    
    /**
    * Compra (pago simulado): descuenta el stock de los videojuegos comprados.
    * @return los videojuegos con su stock actualizado.
    */
    @PostMapping("/compra")
    public List<VideojuegoResponse> comprar(@Valid @RequestBody CompraRequest datos) {
        return videojuegoService.comprar(datos).stream()
            .map(VideojuegoResponse::de)
            .toList();
    }

}
