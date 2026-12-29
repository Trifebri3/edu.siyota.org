<?php

return [
    'keycloak' => [
        'base_url' => rtrim((string) env('KEYCLOAK_BASE_URL', 'https://id.siyota.or.id'), '/'),
        'realm' => env('KEYCLOAK_REALM', 'yota'),
        'client_id' => env('KEYCLOAK_CLIENT_ID', 'yota-edu'),
        'client_secret' => env('KEYCLOAK_CLIENT_SECRET', ''),
        'redirect_uri' => env('KEYCLOAK_REDIRECT_URI', 'http://localhost:8003/auth/callback'),
        'idp_hint' => env('KEYCLOAK_IDP_HINT', 'google'),
    ],
    'core_api_url' => rtrim((string) env('YOTA_CORE_API_URL', 'http://localhost:8001/api/v1'), '/'),
    'hub_url' => rtrim((string) env('YOTA_HUB_URL', 'https://hub.siyota.or.id'), '/'),
];
