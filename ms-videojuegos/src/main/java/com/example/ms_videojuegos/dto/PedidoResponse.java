package com.example.ms_videojuegos.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.example.ms_videojuegos.model.DetallePedido;
import com.example.ms_videojuegos.model.Pedido;
import com.fasterxml.jackson.annotation.JsonFormat;

/** Pedido tal como lo recibe Angular (comprobante y "Mis pedidos"). */
public record PedidoResponse(
    Long id,
    @JsonFormat(pattern = "dd-MM-yyyy HH:mm") LocalDateTime fecha,
    String usuario,
    BigDecimal total,
    String nombre,
    String direccion,
    String comuna,
    String telefono,
    List<Detalle> detalles
) {

    public record Detalle(Long idVideojuego, String titulo, Integer cantidad,
                          BigDecimal precioUnitario, BigDecimal subtotal) {

        static Detalle de(DetallePedido d) {
            return new Detalle(d.getVideojuegoId(), d.getTitulo(), d.getCantidad(),
                d.getPrecioUnitario(), d.subtotal());
        }
    }

    public static PedidoResponse de(Pedido p) {
        return new PedidoResponse(
            p.getId(), p.getFecha(), p.getUsuario(), p.getTotal(),
            p.getNombreDespacho(), p.getDireccion(), p.getComuna(), p.getTelefono(),
            p.getDetalles().stream().map(Detalle::de).toList()
        );
    }
}