# Security Specification — StrongTechConsulting Firestore Rules

## 1. Data Invariants
1. **Default Deny**: Toute lecture ou écriture non explicitement autorisée est refusée.
2. **PII Isolation**: Les collections `consultingRequests` et `contactMessages` contiennent des données personnelles (nom, email, téléphone). Elles autorisent uniquement `create` pour les visiteurs (soumission de formulaire avec statut initial forcé) et réservent strictement `get`, `list`, `update`, `delete` aux administrateurs vérifiés.
3. **Verified Admin Gate**: Un administrateur doit être authentifié avec `request.auth.token.email_verified == true` pour la correspondance par email (`strongg768@gmail.com`) ou posséder un document dans `/admins/{request.auth.uid}`.
4. **Catalog Integrity**: Les projets (`projects`) et articles (`articles`) ne sont listables publiquement que si `published == true` / `status == 'published'`.
5. **Immutable Timestamps & Keys**: `createdAt` doit égaler `request.time` à la création et rester immuable à la mise à jour. Aucun champ fantôme n'est toléré (`hasAll` + `hasOnly`).
6. **Path Variable Hardening**: Tous les ID de document sur `get`, `create`, `update`, `delete` respectent `^[a-zA-Z0-9_\-]+$` et `size() <= 128`.

## 2. The "Dirty Dozen" Payloads (Rejected with PERMISSION_DENIED)
1. **Unauthenticated Admin Read**: Lecture de `/consultingRequests/{id}` sans authentification.
2. **Non-Admin PII Scraping**: `list` sur `/consultingRequests` par un utilisateur connecté non-admin.
3. **Email Spoofing Attack**: Authentification avec email `strongg768@gmail.com` mais `email_verified: false`.
4. **Status Bypass on Lead Create**: `create` sur `/consultingRequests` avec `status: "Projet accepté"` au lieu de `"Nouvelle demande"`.
5. **Shadow Field Injection**: `create` sur `/contactMessages` incluant `{ "isAdmin": true }`.
6. **Timestamp Forgery**: `create` sur `/consultingRequests` avec un `createdAt` antidaté au lieu de `request.time`.
7. **ID Poisoning**: `create` sur `/contactMessages/invalid id with spaces and 1500 chars...`.
8. **Value Poisoning**: `create` sur `/consultingRequests` avec `description` de 10 000 caractères (> 3000).
9. **Unpublished Project Leak**: `list` sur `/projects` demandant un document avec `published: false` par un visiteur.
10. **Draft Article Leak**: `get` sur `/articles/draft-1` (`status: "draft"`) par un visiteur.
11. **Self-Admin Escalation**: `create` sur `/admins/{uid}` par un utilisateur non-admin.
12. **Array Overflow**: `create` sur `/solutions/{id}` avec 50 éléments dans `features` (> 12).
