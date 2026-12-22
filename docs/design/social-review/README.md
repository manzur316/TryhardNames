# Comunidad y desafíos · Revisión de implementación

Estado de los archivos de la fase 5 y del desafío entre jugadores de la fase 7. La revisión final se limitó a comprobaciones offline. La integración en las páginas, las capturas del panel en uso y la validación de producción necesitan evidencia independiente.

## Recorrido

- El componente `apps/web/src/community/SocialPanel.jsx` recibe `owner` en el editor. La participación social requiere consentimiento aparte, un Passport listado y al menos una plataforma pública válida.
- En un perfil, el componente recibe su `slug`. Una sesión válida y dos participantes elegibles permiten seguir, dejar de seguir, comparar plataformas públicas o bloquear. El reporte del perfil se conserva en su diálogo existente.
- La cabecera destaca Comunidad y el contador de avisos sin leer. Las listas privadas se paginan de diez en diez. El violeta identifica acciones, el cian las pestañas y el dorado el desafío. La ilustración ya disponible de la brújula solo aparece en el desafío. La comparación pasa de dos columnas a una por debajo de 520 px.
- Las invitaciones y las notificaciones internas empiezan desactivadas. Cada jugador puede activarlas en Privacy & notifications. Desactivar los avisos vacía la bandeja y desactivar invitaciones cierra desafíos abiertos. La bandeja no envía mensajes externos.
- El desafío consiste en jugar juntos una partida. Solo se permite una invitación por pareja durante siete días, incluso si se rechaza. Se requiere seguimiento mutuo y consentimiento de ambos. La persona invitada acepta o declina. Una vez aceptado, cada persona confirma la partida. El resultado es autodeclarado y no altera XP ni clasificaciones.
- Salir de la comunidad elimina conexiones, notificaciones y desafíos. Desactivar la lista pública también retira el consentimiento social. Los bloqueos persisten. Bloquear corta el vínculo en ambos sentidos y no impide que un visitante anónimo abra un enlace público. Solo aparecen jugadores actualmente listados en la gestión de bloqueos.

## Contrato

La migración `supabase/migrations/20261222000500_community_social.sql` define `public.community_social(p_action,p_slug,p_value,p_section,p_page)`. La llamada autenticada devuelve solo los campos necesarios para el panel. El propietario se deduce de la sesión en el servidor. Los identificadores internos se mantienen en el esquema privado.

Los consumidores internos usan `private.community_blocked(viewer,target)`, `private.community_follows(viewer,target)` y `private.community_followers(target)` con identificadores de Passport. El bloqueo es bilateral. Las funciones de seguimiento cuentan conexiones con ambos extremos listados. Las notificaciones se agrupan por jugador y evento con un intervalo de 24 horas.

## Evidencia y pendientes

- `node --test apps/web/tests/gaming-passport/social.test.js` cubre permisos de acciones de los desafíos, confirmaciones y textos de error.
- ESLint revisó el componente, sus funciones auxiliares y las pruebas unitarias sin advertencias.
- Antes del cambio de alcance, `scripts/test-social.sql` verificó las restricciones de acceso, seguimientos, invitaciones, deduplicación, bloqueo y retirada de participación en una transacción local finalizada con ROLLBACK. El script usa usuarios sintéticos y queda excluido de producción.
- Pendiente de comprobar en una sesión autorizada el diseño real en móvil y escritorio, controles con teclado, navegación entre perfiles y listas, vigencia de permisos y recuentos. No se han generado capturas ni realizado despliegues en esta revisión offline.
