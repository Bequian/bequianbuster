package com.example.ms_videojuegos.model;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Línea de un pedido (tabla BB_PEDIDO_DETALLE).
 * Guarda una copia del título y del precio al momento de la compra:
 * el historial no cambia si el producto se edita o elimina en ms-gestion.
 */
@Entity
@Table(name = "bb_pedido_detalle")
public class DetallePedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "PEDIDO_ID", nullable = false)
    private Pedido pedido;

    @Column(name = "VIDEOJUEGO_ID", nullable = false)
    private Long videojuegoId;

    @Column(name = "TITULO", nullable = false, length = 100)
    private String titulo;

    @Column(name = "CANTIDAD", nullable = false)
    private Integer cantidad;

    @Column(name = "PRECIO_UNITARIO", nullable = false, precision = 12, scale = 2)
    private BigDecimal precioUnitario;

    protected DetallePedido() {
        // requerido por JPA
    }

    public DetallePedido(Long videojuegoId, String titulo, Integer cantidad, BigDecimal precioUnitario) {
        this.videojuegoId = videojuegoId;
        this.titulo = titulo;
        this.cantidad = cantidad;
        this.precioUnitario = precioUnitario;
    }

    /** Precio unitario × cantidad. */
    public BigDecimal subtotal() {
        return precioUnitario.multiply(BigDecimal.valueOf(cantidad));
    }

    public Long getId() { return id; }
    public Pedido getPedido() { return pedido; }
    void setPedido(Pedido pedido) { this.pedido = pedido; }
    public Long getVideojuegoId() { return videojuegoId; }
    public String getTitulo() { return titulo; }
    public Integer getCantidad() { return cantidad; }
    public BigDecimal getPrecioUnitario() { return precioUnitario; }
}