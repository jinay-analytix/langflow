INSERT INTO "user" (
    id,
    username,
    password,
    is_active,
    is_superuser,
    create_at,
    updated_at,
    optins
) VALUES (
    gen_random_uuid(),
    'langflow',
    '$2b$12$R4gfEK/.YqL5OGqgF.WbyuXkJQbwOX5CJxZyAr230xxb8KZK/i5LK',
    true,
    true,
    NOW(),
    NOW(),
    '{"github_starred": false, "dialog_dismissed": false, "discord_clicked": false}'
);
