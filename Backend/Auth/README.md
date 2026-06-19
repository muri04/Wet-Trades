# How to Use

## 1. Model Setup

### Implement Required Interfaces
- Models should implement the following interfaces accordingly:
  - `IAuthUser<TUserRole>`
  - `IAuthUserRole`
  - `IAuthMainEntity<TUserRole>`

### Define Relationships
- Create a `Relations.json` file that defines relationships between models leading to the main entity users have access to.
  - Each relationship has:
    - `parent`: Specifies the parent model.
    - `toMany`: Boolean indicating if the relationship is one-to-many or many-to-many (`true`) or else (`false`).
  - The main entity has an empty string for the `parent` and `false` for `toMany`

### Authorization-Required Properties
- Models requiring **update** or **delete** authorization must have an `ID` property.
- Models requiring **add** authorization must include a `{parent}ID` property.
- Models requiring **get** authorization must have a navigation property pointing to the parent entity.
- **User** model must have `UserRole` collection property. 

### Configure Models for Authorization
- In `OnModelCreating()`, call `AuthService<TUser, TUserRole>.ConfigureAuthModels<TMainEntity>(modelBuilder)` to set up models for authorization requirements.

## 2. `DbContext` Setup
- Your `DbContext` should implement the `IAuthDbContext<TUser, TUserRole>` interface.

## 3. Startup Configuration
- In the `Startup` file:
  - Add `AuthService<TUser, TUserRole>` to DI container as a singleton
  - **Before** building the `app` object:
    - Call `builder.RnD_AddAuthentication(iss, aud, secretKey)` to add authentication services.
      - `iss`: JWT issuer identifier
      - `aud`: JWT audience identifier  
      - `secretKey`: Secret key for JWT signing
    - Call `builder.RnD_AddAuthorization()` to set up authorization services.
  - **After** building the `app` object:
    - Call `app.RnD_EnableAuth<TUser, TUserRole, TContext>(JWTiss, JWTaud, secretKey, OIDCiss, OIDCaud, mainEntity, relationsFile, globalOnly)` to enable authentication and authorization features.
      - `JWTiss`: JWT issuer for token generation
      - `JWTaud`: JWT audience for token generation
      - `secretKey`: Secret key for JWT token signing
      - `OIDCiss`: OIDC issuer for external token validation
      - `OIDCaud`: OIDC audience for external token validation
      - `mainEntity`: Name of the main entity class
      - `relationsFile`: Path to the Relations.json file
      - `globalOnly`: Optional flag to restrict access to global roles only (default: false)

## 4. Authentication Type
- The package uses JWT (JSON Web Tokens) with claims for `userID` and `roles`.
- Provides the following authentication endpoints:
  - `POST /Auth/GetToken` - Authenticate with username/password credentials
  - `POST /Auth/RefreshToken` - Refresh an access token using a refresh token
  - `POST /Auth/GetTokenFromIDToken` - Get tokens from an OIDC ID token

## 5. Configuration Options
### Global-Only Mode
- Set `globalOnly = true` in `RnD_EnableAuth()` to restrict access to only users with global roles (roles with `mainEntityID = null`) or to only support apps with no entity hierarchy.
- When enabled, users with entity-specific roles will be denied access even if they have appropriate permissions.

# API

## Authorization Helpers
- **`RnD_ProtectGet<T>(IQueryable<T> query, ClaimsPrincipal user, int[] requiredAccess)`**: Use on a `DbSet` and chain with any other filters to secure retrieval of data.
- **`Rnd_ProtectAdd<T, TParent>(DbContext dbContext, ClaimsPrincipal user, int[] requiredAccess, List<T> items)`**: Protects adding new data.
- **`Rnd_ProtectUpdate<T>(DbContext dbContext, ClaimsPrincipal user, int[] requiredAccess, List<T> items)`**: Protects modifying existing data.
- **`Rnd_ProtectDelete<T>(DbContext dbContext, ClaimsPrincipal user, int[] requiredAccess, string IDs)`**: Protects deleting data.
