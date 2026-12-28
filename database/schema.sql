PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('admin','technician','requester'))
);
CREATE TABLE IF NOT EXISTS tickets (
 id INTEGER PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL,
 category TEXT NOT NULL, location TEXT NOT NULL, priority TEXT NOT NULL
 CHECK(priority IN ('Baja','Media','Alta','Crítica')),
 status TEXT NOT NULL DEFAULT 'Abierta' CHECK(status IN ('Abierta','En proceso','Resuelta','Cerrada')),
 requester_id INTEGER NOT NULL REFERENCES users(id),
 technician_id INTEGER REFERENCES users(id),
 created_at TEXT NOT NULL DEFAULT (datetime('now')),
 updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS ticket_history (
 id INTEGER PRIMARY KEY, ticket_id INTEGER NOT NULL REFERENCES tickets(id),
 actor_id INTEGER NOT NULL REFERENCES users(id), event TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
