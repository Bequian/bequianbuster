package com.example.ms_videojuegos.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

/** Compra con uno o más productos y sus datos de despacho. */
public record CompraRequest(

    @NotEmpty(message = "La compra debe tener al menos un producto")
    List<@Valid ItemCompra> items,

    @NotNull(message = "Los datos de despacho son obligatorios")
    @Valid
    DespachoRequest despacho

) {}