# CORS Configuration

This document explains the Cross-Origin Resource Sharing (CORS) configuration implemented in the Puskesmas API.

## Overview

The API implements a **strict-origin-when-cross-origin** CORS policy to ensure secure communication between the frontend and backend while preventing unauthorized cross-origin requests.

## Implementation

### CORS Middleware

The CORS configuration is implemented in `internal/middleware/cors.go` with two main functions:

1. **`CORSMiddleware()`** - Basic CORS middleware that allows all origins (use with caution)
2. **`StrictOriginCORS(allowedOrigins []string)`** - Strict CORS middleware implementing the strict-origin-when-cross-origin policy

### Configuration

CORS settings are managed through the configuration system in `internal/config/config.go`:

```go
type Config struct {
    // ... other fields
    AllowedOrigins []string
}
```

### Allowed Origins

By default, the following origins are allowed in development:

- `http://localhost:3000` (React dev server)
- `http://localhost:5173` (Vite dev server)
- `http://127.0.0.1:3000`
- `http://127.0.0.1:5173`

### Environment Variables

You can customize the allowed origins by setting environment variables:

```bash
# Set environment to production
ENVIRONMENT=production

# Add custom allowed origins (comma-separated)
ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
```

## Security Features

### Strict Origin Policy

The implementation follows the **strict-origin-when-cross-origin** policy:

1. **Same-origin requests**: Always allowed
2. **Cross-origin requests**: Only allowed from explicitly configured origins
3. **Credentials**: Supported for authenticated requests
4. **Preflight requests**: Properly handled for complex requests

### Headers

The following CORS headers are set for allowed origins:

- `Access-Control-Allow-Origin`: Set to the specific origin
- `Access-Control-Allow-Credentials`: `true` (for authentication)
- `Access-Control-Allow-Headers`: Standard headers including Authorization
- `Access-Control-Allow-Methods`: GET, POST, PUT, DELETE, OPTIONS

## Usage

The CORS middleware is automatically applied to all routes in `cmd/server/main.go`:

```go
// Add CORS middleware
router.Use(middleware.StrictOriginCORS(cfg.AllowedOrigins))
```

## Production Deployment

When deploying to production:

1. Update the `AllowedOrigins` in the configuration to include your production domain
2. Ensure HTTPS is used for all production origins
3. Remove development origins from the allowed list
4. Consider using environment variables for dynamic configuration

Example production configuration:

```go
if getEnv("ENVIRONMENT", "development") == "production" {
    allowedOrigins = append(allowedOrigins, "https://yourdomain.com")
}
```

## Testing

To test CORS functionality:

1. Start the backend server: `go run cmd/server/main.go`
2. Start the frontend development server
3. Make API requests from the frontend
4. Check browser developer tools for CORS-related errors

## Troubleshooting

### Common Issues

1. **CORS errors in browser console**: Check if the frontend origin is in the allowed list
2. **Authentication failures**: Ensure `Access-Control-Allow-Credentials` is set to `true`
3. **Preflight request failures**: Verify OPTIONS method is handled correctly

### Debug Mode

For debugging, you can temporarily use the permissive `CORSMiddleware()` instead of `StrictOriginCORS()`:

```go
router.Use(middleware.CORSMiddleware()) // Less secure, for debugging only
```

**Note**: Never use the permissive middleware in production. 