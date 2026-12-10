CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creado TEXT NOT NULL DEFAULT (datetime('now')),
  actualizado TEXT,
  tipo TEXT NOT NULL DEFAULT 'tienda',
  nombre TEXT, telefono TEXT, ciudad TEXT, direccion TEXT, entrega TEXT,
  empresa TEXT, interes TEXT, cantidad_aprox TEXT,
  notas TEXT, items TEXT, total INTEGER DEFAULT 0, envio INTEGER DEFAULT 0,
  referido TEXT, estado TEXT NOT NULL DEFAULT 'nuevo', nota_interna TEXT
);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado);
