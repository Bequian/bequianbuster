package cl.bequianbuster.gestion.security;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.AuthenticationServiceException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Valida las credenciales consultando a ms-usuarios (comunicación entre microservicios).
 * ms-gestion no guarda usuarios ni contraseñas: delega la identidad al servicio responsable.
 */
@Component
public class RemoteUserProvider implements AuthenticationProvider {

    private final RestClient restClient;

    public RemoteUserProvider(@Value("${bequianbuster.users.url}") String usersUrl) {
        this.restClient = RestClient.builder().baseUrl(usersUrl).build();
    }

    @Override
    public Authentication authenticate(Authentication authentication) throws AuthenticationException {
        String user = authentication.getName();
        String password = String.valueOf(authentication.getCredentials());

        try {
            RemoteProfile perfil = restClient.get().uri("/auth/perfil")
                .headers(h -> h.setBasicAuth(user, password))
                .retrieve()
                .body(RemoteProfile.class);

            if (perfil == null || perfil.rol() == null || !user.equals(perfil.user())) {
                throw new BadCredentialsException("Perfil remoto inválido");
            }

            return UsernamePasswordAuthenticationToken.authenticated(
                user, null, List.of(new SimpleGrantedAuthority("ROLE_" + perfil.rol())));

        } catch (HttpClientErrorException.Unauthorized | HttpClientErrorException.Forbidden ex) {
            throw new BadCredentialsException("Credenciales inválidas");
        } catch (RestClientException ex) {
            throw new AuthenticationServiceException("Servicio de usuarios no disponible", ex);
        }
    }

    @Override
    public boolean supports(Class<?> tipo) {
        return UsernamePasswordAuthenticationToken.class.isAssignableFrom(tipo);
    }
}