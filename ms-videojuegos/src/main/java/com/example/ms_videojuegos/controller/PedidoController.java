package com.example.ms_videojuegos.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.ms_videojuegos.dto.CompraRequest;
import com.example.ms_videojuegos.dto.PedidoResponse;
import com.example.ms_videojuegos.service.PedidoService;

import jakarta.validation.Valid;

/** API de pedidos: compra (CLIENTE), mis pedidos (CLIENTE) y todos los pedidos (ADMIN). */
@RestController
@RequestMapping("/videojuego")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    /** POST /videojuego/compra → 201 con el pedido registrado en Oracle. */
    @PostMapping("/compra")
    public ResponseEntity<PedidoResponse> comprar(@Valid @RequestBody CompraRequest datos, Authentication auth) {
        PedidoResponse pedido = PedidoResponse.de(pedidoService.comprar(datos, auth.getName()));
        return ResponseEntity.status(HttpStatus.CREATED).body(pedido);
    }

    /** GET /videojuego/pedidos/mios → historial del cliente autenticado. */
    @GetMapping("/pedidos/mios")
    public List<PedidoResponse> misPedidos(Authentication auth) {
        return pedidoService.pedidosDe(auth.getName()).stream().map(PedidoResponse::de).toList();
    }

    /** GET /videojuego/pedidos → todos los pedidos (solo ADMIN). */
    @GetMapping("/pedidos")
    public List<PedidoResponse> todos() {
        return pedidoService.todos().stream().map(PedidoResponse::de).toList();
    }
}