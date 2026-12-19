-- =====================================================================
-- BequianBuster - Script de base de datos: pedidos
-- Base de datos: Oracle Autonomous Database (OCI)
-- Tablas:        BB_PEDIDO (cabecera) y BB_PEDIDO_DETALLE (líneas)
-- Usado por:     ms-videojuegos (compra y consulta de pedidos)
-- Ejecutar después de crear_videojuegos.sql
-- =====================================================================

ALTER SESSION DISABLE PARALLEL DML;

-- Para recrear desde cero, descomenta (¡elimina los pedidos!):
-- DROP TABLE bb_pedido_detalle CASCADE CONSTRAINTS PURGE;
-- DROP TABLE bb_pedido CASCADE CONSTRAINTS PURGE;

CREATE TABLE bb_pedido (
    id               NUMBER GENERATED ALWAYS AS IDENTITY,
    usuario          VARCHAR2(50)   NOT NULL,
    fecha            TIMESTAMP      DEFAULT SYSTIMESTAMP NOT NULL,
    total            NUMBER(12,2)   NOT NULL,
    nombre_despacho  VARCHAR2(100)  NOT NULL,
    direccion        VARCHAR2(200)  NOT NULL,
    comuna           VARCHAR2(50)   NOT NULL,
    telefono         VARCHAR2(20)   NOT NULL,
    CONSTRAINT pk_pedido PRIMARY KEY (id),
    CONSTRAINT ck_pedido_total CHECK (total > 0)
);

CREATE TABLE bb_pedido_detalle (
    id               NUMBER GENERATED ALWAYS AS IDENTITY,
    pedido_id        NUMBER         NOT NULL,
    videojuego_id    NUMBER         NOT NULL,
    titulo           VARCHAR2(100)  NOT NULL,
    cantidad         NUMBER(10,0)   NOT NULL,
    precio_unitario  NUMBER(12,2)   NOT NULL,
    CONSTRAINT pk_pedido_detalle PRIMARY KEY (id),
    CONSTRAINT fk_detalle_pedido FOREIGN KEY (pedido_id)
        REFERENCES bb_pedido (id) ON DELETE CASCADE,
    CONSTRAINT ck_detalle_cantidad CHECK (cantidad > 0),
    CONSTRAINT ck_detalle_precio CHECK (precio_unitario > 0)
);

CREATE INDEX ix_pedido_usuario ON bb_pedido (usuario);
CREATE INDEX ix_detalle_pedido ON bb_pedido_detalle (pedido_id);

COMMENT ON TABLE bb_pedido IS 'Pedidos confirmados por los clientes (pago simulado)';
COMMENT ON TABLE bb_pedido_detalle IS 'Productos de cada pedido';
COMMENT ON COLUMN bb_pedido_detalle.titulo IS
    'Copia del título al comprar: el historial se conserva aunque el producto se edite o elimine';
COMMENT ON COLUMN bb_pedido_detalle.precio_unitario IS 'Precio vigente al momento de la compra';

-- Verificación (después de una compra desde la tienda)
SELECT p.id, p.usuario, p.fecha, p.total, d.titulo, d.cantidad, d.precio_unitario
FROM bb_pedido p
JOIN bb_pedido_detalle d ON d.pedido_id = p.id
ORDER BY p.id DESC;