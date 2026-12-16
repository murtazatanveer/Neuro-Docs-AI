# A. Project Naming Conventions

The project follows four naming conventions:

## 1. Camel Case (nameConventions):

Used for variable names, py file names and function names.

## 2. Pascal Case (NameConventions):

Used for project folder names , Classes names and database collection names.

## 3. Snake Case (name_conventions):

Used for project configurations and config Tests, such as database, authentication, and third-party service configurations.

## 4. Macro Case (NAME_CONVENTIONS):

Used for constant variables.

# B. Project Integrations

The project uses the following third-party integrations, each initialized via a lazy singleton and warmed up during FastAPI app `lifespan` startup:

# 1. Google Firebase Authentication:

Used for user authentication and Firebase ID token verification to secure protected backend endpoints.

# 2. Google Cloud Firestore:

Used for database configuration and integration with the Firestore database.

# 3. Google Gemini API's:

# 5. Pinecone Vector Database.

For storing ector embeddings

# 4. Supabase Storage

For storing Documents

# C. Project Development Approach

## Environment & Security

Store all API keys, credentials, and sensitive configuration values in environment variables (.env).

Never hardcode API keys, secrets, or private configuration directly in the source code.

## Documentation Synchronization

Keep all project documentation aligned with the codebase at all times.

Whenever features are added, modified, or refactored, update the corresponding documentation files—including Endpoints.md, Database Schema.md, and Architecture.md as part of the same workflow.

## Incremental Endpoint Development

Build the backend strictly one endpoint at a time.

Follow a complete lifecycle for each endpoint before moving to the next:

Implement Endpoint X.

Test, verify, and review its behavior individually.

Proceed to Endpoint Y only after Endpoint X is confirmed working and reviewed.

## Dependency Management

When a new backend dependency is required, add it to requirements.txt and install it.

Explicitly report the newly installed package name and the reason it was added.

# D. Endpoints Documentation

Endpoints.md contains a section named Endpoints Architecture, which documents the architecture of each endpoint.

This section includes:

## Endpoint description.

## Endpoint execution flow.

Whenever an endpoint's implementation or functionality changes, the corresponding documentation in the Endpoints Architecture section must also be updated to reflect those changes.

Important: The Endpoints Architecture section must contain only endpoint descriptions and execution flows. Do not include any source code in this section.

# E. Project Folder structure

## Configuration

Contains project configuration files and initialization setups.

## Routes

Contains the API route definitions. Each module has a single route file that holds all endpoints belonging to that module.

## Controllers

Contains request-handling logic, with a separate controller file for each endpoint. For example, if there are 3 routes with 5 endpoints each, there will be 15 controller files in total (5 controller files per route, one per endpoint).Also in the Services folder make subfolder and each subfolder contains services for the specific Module/Route

## Services

Contains the business logic, with a dedicated service file for each endpoint. For example, if there are 3 routes with 5 endpoints each, there will be 15 service files in total (5 service files per route, one per endpoint). Also in the Services folder make subfolder and each subfolder contains services for the specific Module/Route

## Dependencies

Contains project middlewares and reusable FastAPI dependencies.

## Models

Contains Pydantic request/response models and database schema models (if needed), organized as one model file per route.

## Utils

Contains route-independent helper and utility functions reused across the entire project.

## Tests

For Project configurations testing.
