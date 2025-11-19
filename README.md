# React Dashboard Boilerplate

Modern, production-ready React dashboard with TypeScript, Vite, and Tailwind CSS.

## ⚡ Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Run development server
npm run dev
# → http://localhost:3000

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🚀 Tech Stack

- **React 18.3** + TypeScript
- **Vite 7.2** - Fast build tool
- **Tailwind CSS 3.4** - Utility-first CSS
- **React Router 7** - Client-side routing
- **React Hook Form + Yup** - Form validation
- **Redux Toolkit** - State management
- **Custom HTTP Client** - Fetch API wrapper

## 📁 Project Structure

```
src/
├── assets/             # Static assets (images, logos)
├── components/         # Reusable components
│   ├── guards/        # Route protection (ProtectedRoute, RootRedirect)
│   ├── layouts/       # Layout wrappers (MainLayout)
│   ├── navigation/    # Sidebar, Topnav
│   └── ui/            # UI components library
├── constants/          # App-wide constants & navigation
├── hooks/              # Custom React hooks
├── lib/                # Core utilities
│   ├── auth/          # Auth system (useAuth, authService, tokenManager)
│   ├── http/          # HTTP client & interceptors
│   └── utils/         # Helper functions
├── pages/              # Feature modules (page components)
│   ├── auth/          # Login page
│   ├── dashboard/     # Dashboard page
│   └── machine-brands/  # ⭐ REFERENCE IMPLEMENTATION
├── routes/             # Route configuration
└── types/              # TypeScript type definitions
```

### ⭐ Feature Module Pattern (`pages/machine-brands/` as Example)

Each feature follows this structure:

```
machine-brands/
├── components/              # Feature-specific components
│   └── MachineBrandForm.tsx
├── hooks/                   # API & business logic hooks
│   └── useMachineBrands.ts
├── schemas/                 # Validation schemas (Yup)
│   └── MachineBrand.ts
├── types/                   # TypeScript interfaces
│   ├── Formdata.tsx
│   └── MachineBrandList.tsx
├── MachineBrandList.tsx     # List page (main view)
├── MachineBrandAdd.tsx      # Add page
├── MachineBrandUpdate.tsx   # Edit page
└── index.ts                 # Barrel export (public API)
```

**Why this structure?**

- ✅ **All related code in one place** - Easy to find & maintain
- ✅ **Clear separation** - hooks/, components/, schemas/, types/
- ✅ **Scalable** - Can grow to 20+ files without being messy
- ✅ **Consistent** - Every feature follows same pattern
- ✅ **Type-safe** - TypeScript interfaces for all data

---

## 🚀 Creating a New Feature

**Use `machine-brands/` as your template!** Follow these steps:

### Step 1: Create Folder Structure

```bash
# Create new feature
mkdir -p src/pages/products/{components,hooks,schemas,types}
```

### Step 2: Create Required Files

```
products/
├── components/
│   └── ProductForm.tsx       # Form component
├── hooks/
│   └── useProducts.ts        # API hook
├── schemas/
│   └── Product.ts            # Yup validation
├── types/
│   ├── Formdata.tsx          # Form data interface
│   └── ProductList.tsx       # List response interface
├── ProductList.tsx           # List page
├── ProductAdd.tsx            # Add page
├── ProductUpdate.tsx         # Edit page
└── index.ts                  # Barrel export
```

### Step 3: Implement Hook (`hooks/useProducts.ts`)

```typescript
import { useState, useEffect } from 'react';
import type { ProductsResponse } from '../types/ProductList';

export const useProducts = ({ page = 1, search = '' } = {}) => {
  const [data, setData] = useState<ProductsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch from API
    // Handle loading, error
  }, [page, search]);

  return { data, isLoading, error };
};
```

### Step 4: Create Schema (`schemas/Product.ts`)

```typescript
import * as yup from 'yup';

export const productSchema = yup.object({
  name: yup.string().required('Name is required'),
  price: yup.number().required('Price is required').positive(),
});

export type ProductFormData = yup.InferType<typeof productSchema>;
```

### Step 5: Add Barrel Export (`index.ts`)

```typescript
export { default as ProductList } from './ProductList';
export { default as ProductAdd } from './ProductAdd';
export { default as ProductUpdate } from './ProductUpdate';
export * from './types/ProductList';
export * from './hooks/useProducts';
```

### Step 6: Add Route (`App.tsx`)

```tsx
import { ProductList } from './pages/products';

<Route path="products" element={<ProductList />} />;
```

### Step 7: Add Navigation (`constants/navigations.tsx`)

```tsx
{
  name: 'Products',
  href: '/products',
  icon: ShoppingCartIcon,
}
```

**📋 Checklist:**

- [ ] Folder structure created (`components/`, `hooks/`, `schemas/`, `types/`)
- [ ] Types defined (`Formdata.tsx`, `[Feature]List.tsx`)
- [ ] Schema created with Yup validation
- [ ] Hook implemented for API calls
- [ ] Pages created (List, Add, Update)
- [ ] Form component created
- [ ] Barrel export (`index.ts`) added
- [ ] Route added to `App.tsx`
- [ ] Navigation menu item added

---

## 📦 Understanding `index.ts` (Barrel Exports)

### 🤔 What is `index.ts`?

`index.ts` is a **barrel export file** - it re-exports everything from a module in one place. Think of it as the **"front door"** of your feature.

### ❌ **WITHOUT `index.ts`** (The Old Way)

```tsx
// App.tsx - MESSY, LONG IMPORTS ❌
import MachineBrandList from './pages/machine-brands/MachineBrandList';
import MachineBrandAdd from './pages/machine-brands/MachineBrandAdd';
import MachineBrandUpdate from './pages/machine-brands/MachineBrandUpdate';
import { useMachineBrands } from './pages/machine-brands/hooks/useMachineBrands';
import { MachineBrand } from './pages/machine-brands/types/MachineBrandList';
import { MachineBrandFormData } from './pages/machine-brands/schemas/MachineBrand';

// OtherComponent.tsx - SAME LONG IMPORTS ❌
import { MachineBrand } from './pages/machine-brands/types/MachineBrandList';
import { useMachineBrands } from './pages/machine-brands/hooks/useMachineBrands';
```

**Problems:**

- ❌ You need to know exact file locations
- ❌ 6 import lines for 1 feature!
- ❌ If you rename `MachineBrandList.tsx`, all imports break
- ❌ Exposes internal structure (hooks/, types/, schemas/)
- ❌ Repetitive and error-prone

---

### ✅ **WITH `index.ts`** (The Clean Way)

**Step 1: Create `index.ts` in your feature folder**

```typescript
// src/pages/machine-brands/index.ts
export { default as MachineBrandList } from './MachineBrandList';
export { default as MachineBrandAdd } from './MachineBrandAdd';
export { default as MachineBrandUpdate } from './MachineBrandUpdate';
export * from './types/MachineBrandList';
export * from './hooks/useMachineBrands';
```

**Step 2: Import becomes SUPER CLEAN**

```tsx
// App.tsx - CLEAN, SHORT ✅
import { MachineBrandList, MachineBrandAdd, MachineBrandUpdate } from './pages/machine-brands';

// OtherComponent.tsx - ONE LINE ✅
import { MachineBrand, useMachineBrands } from './pages/machine-brands';
```

**Benefits:**

- ✅ Import from folder, not specific files
- ✅ 1 line instead of 6!
- ✅ Rename files freely, imports don't break
- ✅ Hide internal structure
- ✅ Clean and professional

---

### 📊 Real Example: Before & After

#### **Scenario: You have a ProductsPage component that uses machine brands**

**❌ WITHOUT index.ts:**

```tsx
// ProductsPage.tsx
import React from 'react';
// 😫 Need to know exact paths
import { MachineBrand } from '../machine-brands/types/MachineBrandList';
import { useMachineBrands } from '../machine-brands/hooks/useMachineBrands';
import MachineBrandList from '../machine-brands/MachineBrandList';

export const ProductsPage = () => {
  const { data } = useMachineBrands();
  // ... rest of component
};
```

**✅ WITH index.ts:**

```tsx
// ProductsPage.tsx
import React from 'react';
// 😍 Clean and simple!
import { MachineBrand, useMachineBrands, MachineBrandList } from '../machine-brands';

export const ProductsPage = () => {
  const { data } = useMachineBrands();
  // ... rest of component
};
```

---

### 🔄 Refactoring Made Easy

**Scenario: You reorganize files inside machine-brands/**

**❌ WITHOUT index.ts:**

```bash
# You move useMachineBrands.ts to a different location
mv hooks/useMachineBrands.ts api/useMachineBrands.ts

# Now you have to find and update ALL these imports: 😱
# - App.tsx
# - ProductsPage.tsx
# - ReportsPage.tsx
# - DashboardPage.tsx
# ... 10+ files need updates!
```

**✅ WITH index.ts:**

```bash
# You move useMachineBrands.ts to a different location
mv hooks/useMachineBrands.ts api/useMachineBrands.ts

# Only update 1 file: 😎
# src/pages/machine-brands/index.ts
export * from './api/useMachineBrands';  // Changed from './hooks/...'

# All other files? NO CHANGES NEEDED! ✅
# - App.tsx - still works ✅
# - ProductsPage.tsx - still works ✅
# - ReportsPage.tsx - still works ✅
```

---

### 🎯 When to Use `index.ts`

| Location                 | Use index.ts? | Why                          |
| ------------------------ | ------------- | ---------------------------- |
| `pages/[feature]/`       | ✅ **YES**    | Export public API of feature |
| `components/ui/`         | ✅ **YES**    | Export all UI components     |
| `components/guards/`     | ✅ **YES**    | Export all guard components  |
| `hooks/`                 | ✅ **YES**    | Export all custom hooks      |
| `components/navigation/` | ✅ **YES**    | Export Sidebar, Topnav       |
| `lib/auth/`              | ✅ **YES**    | Export auth utilities        |
| Random utility file      | ❌ **NO**     | Not a module                 |

---

### 📝 Common `index.ts` Patterns

#### **Pattern 1: Default Exports (Components/Pages)**

```typescript
// When your files use `export default`
export { default as ComponentName } from './ComponentName';
export { default as AnotherComponent } from './AnotherComponent';
```

#### **Pattern 2: Named Exports (Hooks/Utils)**

```typescript
// When your files use `export const` or `export function`
export * from './useCustomHook';
export * from './helperFunctions';
```

#### **Pattern 3: Mixed (Real-world)**

```typescript
// src/pages/machine-brands/index.ts
// Default exports (pages)
export { default as MachineBrandList } from './MachineBrandList';
export { default as MachineBrandAdd } from './MachineBrandAdd';
export { default as MachineBrandUpdate } from './MachineBrandUpdate';

// Named exports (types, hooks)
export * from './types/MachineBrandList';
export * from './types/Formdata';
export * from './hooks/useMachineBrands';

// DON'T export schemas/components (internal only)
// ❌ export * from './schemas/MachineBrand';
// ❌ export * from './components/MachineBrandForm';
```

---

### 🚫 What NOT to Export

**Keep these INTERNAL (don't put in index.ts):**

```typescript
// ❌ DON'T export these
// - Internal components (MachineBrandForm.tsx)
// - Schemas (MachineBrand.ts)
// - Helper functions only used inside module
// - Test files
```

**Why?** These are **implementation details**. Other modules shouldn't depend on them.

**✅ DO export these:**

```typescript
// ✅ Export public API only
// - Pages (List, Add, Update)
// - Types (interfaces that other modules need)
// - Hooks (if they're reusable)
```

---

### 💡 Pro Tips for Junior Devs

1. **Always create `index.ts`** when you make a new folder in:
   - `pages/[feature]/`
   - `components/[group]/`
   - `hooks/`

2. **Think of `index.ts` as your module's public API**
   - Only export what others need to use
   - Keep internal stuff internal

3. **Update `index.ts` when you add new public files**
   - Added new page? Export it!
   - Added new type? Export it!

4. **Test your exports**
   ```bash
   # Make sure you can import like this:
   import { Something } from './pages/feature'
   # Not like this:
   import { Something } from './pages/feature/types/Something'
   ```

---

### 🎓 Quick Quiz

**Q: I created `ProductList.tsx` in `pages/products/`. What should I do?**

A: Add to `pages/products/index.ts`:

```typescript
export { default as ProductList } from './ProductList';
```

**Q: I renamed `ProductList.tsx` to `ProductsPage.tsx`. What breaks?**

A: Only `index.ts` needs update:

```typescript
// Before
export { default as ProductList } from './ProductList';

// After
export { default as ProductList } from './ProductsPage';
```

All other imports still work! ✅

**Q: Should I export `ProductForm.tsx` in index.ts?**

A: **NO** if it's only used inside the products module. **YES** if other features need it.

---

### 📌 Summary

**`index.ts` = Front Door of Your Module**

| Without index.ts                    | With index.ts                  |
| ----------------------------------- | ------------------------------ |
| `import X from './folder/sub/file'` | `import { X } from './folder'` |
| 6+ import lines                     | 1-2 import lines               |
| Know exact file paths               | Import from folder             |
| Refactor = update 10+ files         | Refactor = update 1 file       |
| Messy                               | Clean ✨                       |

**Remember:** Every folder in `pages/`, `components/`, `hooks/` should have an `index.ts`!

---

## 🔐 Authentication Flow

### Setup

1. **Configure API URL** in `.env`:

   ```env
   VITE_APP_RBAC_USER_API_BASE_URL=http://your-api-url/api
   ```

2. **Login** (`POST /v1/auth/login`):

   ```typescript
   **Login Example:**
   ```

```typescript
import { TokenManager } from '@/lib/auth/tokenManager';

const response = await httpClient.post('/v1/auth/login', {   // Response
   { accessToken, refreshToken }
```

3. **Token Storage**:
   - `accessToken` → Cookie (via TokenManager) + localStorage
   - `refreshToken` → localStorage
   - `user_data` → Decoded from JWT, saved to localStorage

4. **Protected Routes**:

   ```tsx
   <ProtectedRoute>
     <YourComponent />
   </ProtectedRoute>
   ```

5. **Logout**:
   ```typescript
   const { logout } = useAuth();
   await logout(); // Clears all tokens & redirects to /login
   ```

## 📝 Creating New Pages

### 1. Page with API Integration

```bash
src/pages/
└── your-feature/
    ├── index.ts                 # Barrel export
    ├── YourFeature.tsx         # Main component
    ├── useYourFeature.ts       # API hook
    └── types.ts                # TypeScript types
```

**Example Hook Pattern**:

```typescript
// useYourFeature.ts
import { useState, useEffect } from 'react';
import { TokenManager } from '@/lib/auth/tokenManager';

export const useYourFeature = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const token = TokenManager.getAuthToken();
      const response = await fetch(`${API_URL}/endpoint`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        TokenManager.clearAllTokens();
        window.location.href = '/login';
        return;
      }

      const result = await response.json();
      setData(result.data);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  return { data, isLoading, error };
};
```

### 2. Add Route to App.tsx

```tsx
import { YourFeature } from './pages/your-feature';

<Route path="your-feature" element={<YourFeature />} />;
```

### 3. Add to Navigation

```tsx
// src/constants/navigations.tsx
{
  name: 'Your Feature',
  href: '/your-feature',
  icon: YourIcon,
}
```

## 🎨 UI Components

Pre-built components in `src/components/ui/`:

- `ActionMenu.tsx` - Dropdown action menus
- `Button.tsx` - Variants: primary, secondary, outline
- `CardForm.tsx` - Form card wrapper
- `Checkbox.tsx` - Checkbox form controls
- `ComboBoxes.tsx` - Searchable combo boxes
- `DatePicker.tsx` - Date input picker
- `Dialog.tsx` - Dialog components
- `Dropdown.tsx` - Select dropdowns
- `ErrorAlert.tsx` - Error alert messages
- `InfoSection.tsx` - Info sections
- `Input.tsx` - Form inputs with error states
- `LoadingOverlay.tsx` - Loading overlays
- `Modal.tsx` - Dialog/modal overlays
- `MultiTagDropdown.tsx` - Multi-select tag dropdown
- `Pagination.tsx` - Page navigation
- `Radio.tsx` - Radio form controls
- `SidebarPreview.tsx` - Sidebar preview component
- `Skeleton.tsx` - Loading placeholders
- `Table.tsx` - Data tables with sorting
- `Tabs.tsx` - Tab navigation
- `Textarea.tsx` - Textarea inputs

**Usage**:

```tsx
import { Button } from '@/components/ui/Button';

<Button variant="primary" onClick={handleClick}>
  Submit
</Button>;
```

## ✅ Form Validation with Yup

### Structure

Validation schemas are **colocated with features** for better maintainability:

```
src/pages/
  machine-brands/
    MachineBrands.tsx
    schema.ts          ← Feature-specific validation
    types.ts
  users/
    Users.tsx
    schema.ts          ← Feature-specific validation

src/lib/utils/
  commonValidations.ts ← Reusable validators
```

### Common Validators

```typescript
// src/lib/utils/commonValidations.ts
import { validators } from '@/lib/utils/commonValidations';

// Available validators:
validators.email; // Email validation
validators.phone; // Indonesia phone format
validators.requiredString(name, maxLength);
validators.positiveNumber(name);
validators.password; // Strong password rules
validators.confirmPassword; // Password matching
validators.url; // URL validation
validators.arrayMinLength(name, min);
```

### Feature-Specific Schema Example

```typescript
// src/pages/machine-brands/schema.ts
import * as yup from 'yup';
import { validators } from '@/lib/utils/commonValidations';
import { validateWithYup } from '@/lib/utils/validationHelpers';

export const machineBrandFields = {
  name: validators.requiredString('Machine brand name', 50),
  code: yup
    .string()
    .required()
    .matches(/^[A-Z0-9-]+$/),
};

export const machineBrandSchema = yup.object({
  name: machineBrandFields.name,
  code: machineBrandFields.code,
});

export type MachineBrandFormData = yup.InferType<typeof machineBrandSchema>;

export const validateMachineBrand = async (data: unknown) =>
  await validateWithYup<MachineBrandFormData>(machineBrandSchema, data);
```

### Usage in Components (React Hook Form)

```typescript
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { machineBrandSchema, MachineBrandFormData } from './schema';

const MyForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MachineBrandFormData>({
    resolver: yupResolver(machineBrandSchema),
  });

  const onSubmit = async (data: MachineBrandFormData) => {
    // Data is automatically validated
    await apiClient.post('/machine-brands', data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input {...register('name')} error={errors.name?.message} />
      <Button type="submit">Submit</Button>
    </form>
  );
};
```

### Manual Validation (API/Custom Logic)

```typescript
import { validateMachineBrand } from './schema';

const result = await validateMachineBrand(formData);

if (result.success) {
  console.log('Valid data:', result.data);
} else {
  console.log('Errors:', result.errors);
  // result.errors = { name: 'Required', code: 'Invalid format' }
}
```

## ⚙️ Environment Variables

All variables must start with `VITE_APP_` (Vite requirement):

```env
# API Configuration
VITE_APP_API_BASE_URL=http://localhost:8000/api
VITE_APP_RBAC_USER_API_BASE_URL=http://api-url/api
VITE_APP_MULTIPARTS_API_BASE_URL=http://localhost:8000/api
VITE_APP_API_TIMEOUT=30000

# Environment
VITE_APP_ENV=development

# Feature Flags
VITE_APP_ENABLE_ANALYTICS=false
VITE_APP_ENABLE_DEBUG=true
```

**Access in code**:

```typescript
const apiUrl = import.meta.env.VITE_APP_API_BASE_URL;
const isDev = import.meta.env.MODE === 'development';
```

## 🛠️ Development Guidelines

### File Naming

- Components: `PascalCase.tsx`
- Hooks: `useCamelCase.ts`
- Utils: `camelCase.ts`
- Types: `PascalCase.tsx` or `types.ts`

### Import Aliases

```typescript
import { Component } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth/useAuth';
import { TokenManager } from '@/lib/auth/tokenManager';
```

### Code Organization

- ✅ Use **pages/** for page components
- ✅ Use **hooks/** for custom hooks (not services/)
- ✅ Keep API logic in custom hooks
- ✅ Use TypeScript interfaces for all data
- ✅ Handle 401 errors → clear tokens & redirect to login

### Best Practices

- Always check token before API calls
- Use `TokenManager` for auth token operations
- Decode JWT for user data, don't store separately from backend
- Handle loading and error states in UI
- Use React Hook Form for forms
- Validate with Yup schemas

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 📦 Build & Deploy

### Local Build

```bash
# Production build
npm run build
# → Output in dist/

# Preview production build
npm run preview
```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d
# → App available at http://localhost:3000

# Or build manually
docker build -t dashboard-app .
docker run -p 3000:80 dashboard-app

# Stop containers
docker-compose down
```

**Docker Stack:**

- Multi-stage build (optimized image size)
- Nginx for serving static files
- SPA routing configured
- Gzip compression enabled

## 🔧 Troubleshooting

### Login redirect loop

- Check browser console for token save logs
- Verify `TokenManager.getAuthToken()` returns token
- Check localStorage has: `auth_token`, `refresh_token`, `user_data`

### API CORS errors

- Ensure backend allows your origin
- Check API base URL in `.env`

### Process is not defined

- Use `import.meta.env` not `process.env` (Vite requirement)

### Build errors

- Clear node_modules: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`

## 📄 License

MIT

---

**Ready to use!** 🚀 Fork, customize, and build your dashboard.
