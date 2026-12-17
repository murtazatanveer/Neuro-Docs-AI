# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Project Development Approach

I develop the React project page-by-page and module-by-module. I first complete one page or module before moving on to the next.

For each page or module, I follow this approach:

1. **UI Development:** First, develop and complete the UI of the page or module.
2. **Backend Integration:** Once the UI is completed, connect the page or module to its specific backend API endpoints.
3. **Response and Error Handling:** Handle the API responses, server-side exceptions, errors, and behaviors appropriately within the client-side architecture and UI.

## Frontend Folder Structure (My Project project folder structure)

All project code is located inside the src directory.

1. Components

The Components folder contains components that are shared across the project.

Any component reused across more than two screens is classified as a shared component. Our project includes several shared components, such as BillBreakDownCard.js and BrandHeader.js.

2. Hooks

The Hooks folder contains hooks that are shared across the project.

Any hook reused across more than two screens is classified as a shared hook. Our project includes shared hook, such as useCountUp.js

3. Utils

The Utils folder contains utility functions that are shared across the project.

Note: All three of these above folders are located inside the Common folder.

3. Configuration

The Configuration folder contains configurations for external services used in the project, such as Firebase and backend configuration.

5. Project Page/Module Folders

Each page/module has its own dedicated folder containing:

Main file (like Dashboard.jsx)

-> components

-> hooks

-> utils

The components, hooks, and utils folders inside a specific page/module contain only the components, hooks, and utility functions that belong to that page/module.

If a component, hook, or utility function is initially used within a specific page/module but is later shared by another page/module, it must be moved to the corresponding global Components, Hooks, or Utils folder.

These page/module folders are not limited to a single folder. The project can contain multiple such folders.
