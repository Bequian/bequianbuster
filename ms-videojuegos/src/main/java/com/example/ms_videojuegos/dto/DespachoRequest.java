package com.example.ms_videojuegos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Datos de despacho de una compra (sin datos de pago: el pago es simulado). */
public record DespachoRequest(

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100, message = "El nombre supera los 100 caracteres")
    @Pattern(regexp = "^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$", message = "El nombre solo puede contener letras")
    String nombre,

    @NotBlank(message = "La dirección es obligatoria")
    @Size(max = 200, message = "La dirección supera los 200 caracteres")
    String direccion,

    @NotBlank(message = "La comuna es obligatoria")
    @Size(max = 50, message = "La comuna supera los 50 caracteres")
    String comuna,

    @NotBlank(message = "El teléfono es obligatorio")
    @Pattern(regexp = "^\\+?56\\s?9\\s?\\d{4}\\s?\\d{4}$", message = "Teléfono móvil chileno no válido (+56 9 XXXX XXXX)")
    String telefono

) {}