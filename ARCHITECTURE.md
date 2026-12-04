# Architecture

The client owns movement and rendering. The server owns all progression. A shared map defines interiors and interaction points. Pure domain reducers take a server clock and versioned state. A single Redis transaction per installation coordinates player and civic state in the slice. A local file adapter is development-only. The Three.js renderer is lazy-loaded and the compatibility renderer shares input and collision.
