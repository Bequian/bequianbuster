package com.example.ms_videojuegos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.example.ms_videojuegos.model.Pedido;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    /** Pedidos de un cliente, del más reciente al más antiguo, con su detalle cargado. */
    @EntityGraph(attributePaths = "detalles")
    List<Pedido> findByUsuarioOrderByFechaDesc(String usuario);

    /** Todos los pedidos (vista del administrador). */
    @EntityGraph(attributePaths = "detalles")
    List<Pedido> findAllByOrderByFechaDesc();
}