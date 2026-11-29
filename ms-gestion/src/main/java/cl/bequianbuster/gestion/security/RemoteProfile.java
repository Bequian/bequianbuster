package cl.bequianbuster.gestion.security;

/** Perfil que devuelve ms-usuarios en GET /auth/perfil. */
public record RemoteProfile(String user, String rol) {
}