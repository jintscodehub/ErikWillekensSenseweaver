# Changelog

## [1.6.0] - 2025-06-29

### Added

- **Inline Node Editing**: Node editing now uses the same inline-based interface
  - Click the edit button to open an inline form positioned at the node
  - Immediate text selection for quick editing
  - Consistent experience with node creation workflow
- **Inline Node Relationship Creation**: New streamlined relationship creation
  - `InlineNodeRelationshipForm` component for creating relationships inline
  - Search-based target node selection with real-time filtering
  - Progressive form expansion showing relationship preview
  - Positioned contextually near the source node
- **Enhanced User Experience**:
  - All interactions now use consistent inline-based forms
  - Smart positioning for edit and relationship forms
  - Real-time search and filtering for relationship targets
  - Visual relationship preview before creation

### Technical

- Enhanced `InlineNodeForm` to support both creation and editing modes
- New `InlineNodeRelationshipForm` with search functionality
- Updated `NodeItem` with inline-based edit and relationship handlers
- Improved `NodeList` to manage multiple inline form types
- Better positioning logic for contextual form placement

### Changed

- **Edit Workflow**: Node editing now uses inline forms
- **Relationship Creation**: Streamlined with search-based target selection
- **Form Positioning**: Smart positioning based on node location and available space
- **Interaction Consistency**: All node operations now use the same inline-based approach

## [1.5.0] - 2025-06-20

### Added

- **Click-Anywhere Node Creation**: Revolutionary inline-based node creation system
  - Click anywhere in the NodeList area to create a new node with an inline node form
  - Form appears at click position with immediate text input capability
  - Smooth transition from cursor input to full form as user types
  - Proper indentation for child nodes when using the + button
- **Enhanced Child Node Creation**:
  - Clicking the + button now shows inline form positioned under parent with appropriate indentation
  - Visual indication of parent-child relationship during creation
  - Contextual positioning based on node hierarchy level
- **Improved User Experience**:
  - Intuitive text cursor with blinking animation
  - Keyboard shortcuts: Enter to create, Escape to cancel
  - Progressive form expansion as user starts typing
  - Click-to-focus behavior with proper event handling

### Technical

- New `InlineNodeForm` component for inline-based input
- Enhanced `NodeList` with click detection and positioning logic
- Updated `NodeItem` with inline-based child creation
- Improved event handling to prevent conflicts with existing interactions

### Changed

- **Node Creation Workflow**:
  - Primary method is now click-anywhere for inline node creation
  - Traditional toolbar "New Node" button still available
  - Child node creation via + button now uses cursor positioning
- **Visual Feedback**: Enhanced cursor and form animations for better user experience

### Removed

- Modal-based node and relationship forms (replaced with inline alternatives)
- `NodeForm` and `RelationshipForm` components (replaced with inline versions)

## [1.3.0] - 2025-06-10

### Added

- **Visual Relationship Connections**:
  - Thin curved lines connecting related nodes with directional arrows
  - Interactive tooltips showing relationship types on hover
  - Dynamic connection rendering based on node positions
- **Enhanced Relationship Visualization**:
  - Two-way relationship indicators
  - Color-coded relationship lines
  - Smooth animations for connection rendering

### Technical

- New `NodeConnections` component for rendering relationship lines
- SVG-based connection system with curved paths
- Real-time position tracking for dynamic connections

## [1.1.0] - 2025-01-06

### Added

- **Two-Way Relationships**:
  - Nodes can now have bidirectional relationships
  - Relationship types: "is part of", "contains", "relates to", "depends on", "supports"
  - Visual indicators for both outgoing and incoming relationships
- **Enhanced Node Details Panel**:
  - Displays both outgoing and incoming relationships
  - Clear visual distinction between relationship directions
  - Improved relationship visualization in node items

### Technical

- Enhanced relationship data model
- Improved relationship rendering logic
- Better relationship type handling and display

## [1.0.0] - 2025-06-01

### Added

- **Core Hierarchical Outliner Features**:
  - Node creation, editing, and deletion
  - Hierarchical node structure with parent-child relationships
  - Drag and drop functionality for reorganizing nodes
  - Node expansion/collapse for better navigation
- **Search and Navigation**:
  - Real-time search functionality
  - Node selection and detailed view
  - Responsive design for desktop and mobile
- **Data Management**:
  - Local storage persistence
  - Export/import functionality (JSON format)
  - Data clearing capability
- **User Interface**:
  - Clean, modern design with Tailwind CSS
  - Smooth animations with Framer Motion
  - Intuitive toolbar with essential actions
  - Help modal with usage instructions
- **Database Schema**:
  - PostgreSQL schema for nodes and relationships
  - Hierarchical data support with recursive queries
  - Relationship constraints and indexing
  - Timestamp tracking for data changes

### Technical Stack

- **Frontend**: React 18, JavaScript (JSX)
- **Styling**: Tailwind CSS with custom color system
- **State Management**: Zustand
- **Drag & Drop**: React DND
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Database**: PostgreSQL with Supabase or Any other Alternatives
