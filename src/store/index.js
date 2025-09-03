import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";

// This would be replaced with actual database operations in a real application
const saveToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving to localStorage:", error);
  }
};

const loadFromLocalStorage = (key, defaultValue) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (error) {
    console.error("Error loading from localStorage:", error);
    return defaultValue;
  }
};

export const useStore = create((set, get) => ({
  nodes: loadFromLocalStorage("nodes", {}),
  relationships: loadFromLocalStorage("relationships", {}),
  nodeTypesList: loadFromLocalStorage("nodeTypesList", []),
  selectedNodeId: null,
  searchQuery: "",

  addNode: (nodeData) => {
    const generateNode = (data, parentId = null) => {
      const id = uuidv4();
      const node = {
        id,
        title: data.title || data.label,
        description: data.description || "",
        nodeType: data.nodeType || data.value || "",
        isNodeType: data.isNodeType || false,
        parentId,
        isExpanded: true,
        children: [],
      };

      const childIds = [];
      if (Array.isArray(data.childNodes) && data.childNodes.length > 0) {
        data.childNodes.forEach((child) => {
          const childNode = generateNode(child, id);
          updatedNodes[childNode.id] = childNode;
          childIds.push(childNode.id);
        });
      }
      node.children = childIds;
      return node;
    };

    let updatedNodes = {};
    const rootNode = generateNode(nodeData, nodeData.parentId);
    updatedNodes[rootNode.id] = rootNode;

    set((state) => {
      const mergedNodes = { ...state.nodes, ...updatedNodes };

      // Add node to parent if applicable
      if (rootNode.parentId && mergedNodes[rootNode.parentId]) {
        mergedNodes[rootNode.parentId] = {
          ...mergedNodes[rootNode.parentId],
          children: [...mergedNodes[rootNode.parentId].children, rootNode.id],
        };
      }

      // Update nodeTypesList
      let updatedNodeTypesList = [...state.nodeTypesList];
      const collectNodeTypes = (node) => {
        if (
          node.isNodeType &&
          node.title &&
          !updatedNodeTypesList.includes(node.title)
        ) {
          updatedNodeTypesList.push(node.title);
        }
        node.children.forEach((childId) =>
          collectNodeTypes(mergedNodes[childId])
        );
      };
      collectNodeTypes(rootNode);

      saveToLocalStorage("nodes", mergedNodes);
      saveToLocalStorage("nodeTypesList", updatedNodeTypesList);

      return { nodes: mergedNodes, nodeTypesList: updatedNodeTypesList };
    });

    return rootNode.id;
  },

  updateNode: (id, updates) => {
    set((state) => {
      if (!state.nodes[id]) return state;

      const updatedNodes = { ...state.nodes };

      const updateRecursive = (nodeId, nodeUpdates) => {
        const oldNode = updatedNodes[nodeId];

        // 1️⃣ Update base node properties
        updatedNodes[nodeId] = {
          ...oldNode,
          title: nodeUpdates.title ?? nodeUpdates.label ?? oldNode.title,
          description: nodeUpdates.description ?? oldNode.description,
          nodeType:
            nodeUpdates.nodeType ?? nodeUpdates.value ?? oldNode.nodeType,
          isNodeType:
            nodeUpdates.isNodeType !== undefined
              ? nodeUpdates.isNodeType
              : oldNode.isNodeType,
        };

        // 2️⃣ Sync child nodes only if provided & non-empty
        if (
          Array.isArray(nodeUpdates.childNodes) &&
          nodeUpdates.childNodes.length > 0
        ) {
          const existingChildren = new Set(oldNode.children || []);
          const newChildren = [];

          nodeUpdates.childNodes.forEach((childNode) => {
            let childId = childNode.id;

            if (childId && updatedNodes[childId]) {
              // Child exists → update it
              updatedNodes[childId] = {
                ...updatedNodes[childId],
                title: childNode.label ?? updatedNodes[childId].title,
                nodeType: childNode.value ?? updatedNodes[childId].nodeType,
              };
            } else {
              // Create new child
              childId = uuidv4();
              updatedNodes[childId] = {
                id: childId,
                title: childNode.label,
                description: "",
                nodeType: childNode.value,
                isNodeType: false,
                parentId: nodeId,
                isExpanded: true,
                children: [],
              };
            }

            newChildren.push(childId);
            existingChildren.delete(childId);

            // Recurse for nested children
            if (
              Array.isArray(childNode.childNodes) &&
              childNode.childNodes.length > 0
            ) {
              updateRecursive(childId, childNode);
            }
          });

          // Remove children that were removed
          existingChildren.forEach((orphanId) => {
            delete updatedNodes[orphanId];
          });

          // Update parent’s children array
          updatedNodes[nodeId] = {
            ...updatedNodes[nodeId],
            children: newChildren,
          };
        }
      };

      // Run the recursion starting from the node to update
      updateRecursive(id, updates);

      // 3️⃣ Update nodeTypesList recursively
      let updatedNodeTypesList = [...state.nodeTypesList];
      const collectNodeTypes = (node) => {
        if (
          node.isNodeType &&
          node.title &&
          !updatedNodeTypesList.includes(node.title)
        ) {
          updatedNodeTypesList.push(node.title);
        }
        node.children.forEach((childId) =>
          collectNodeTypes(updatedNodes[childId])
        );
      };
      collectNodeTypes(updatedNodes[id]);

      saveToLocalStorage("nodes", updatedNodes);
      saveToLocalStorage("nodeTypesList", updatedNodeTypesList);

      return { nodes: updatedNodes, nodeTypesList: updatedNodeTypesList };
    });
  },

  deleteNode: (id) => {
    set((state) => {
      if (!state.nodes[id]) return state;

      const nodesToDelete = [id];
      const getChildrenRecursively = (nodeId) => {
        const node = state.nodes[nodeId];
        if (node && node.children.length > 0) {
          node.children.forEach((childId) => {
            nodesToDelete.push(childId);
            getChildrenRecursively(childId);
          });
        }
      };

      getChildrenRecursively(id);

      // Delete relationships involving any of these nodes
      const updatedRelationships = { ...state.relationships };
      Object.keys(state.relationships).forEach((relationshipId) => {
        const relationship = state.relationships[relationshipId];
        if (
          nodesToDelete.includes(relationship.sourceId) ||
          nodesToDelete.includes(relationship.targetId)
        ) {
          delete updatedRelationships[relationshipId];
        }
      });

      // Remove deleted node from parent's children array
      const nodeToDelete = state.nodes[id];
      const updatedNodes = { ...state.nodes };

      // Remove from nodeTypesList if it was a nodeType
      let updatedNodeTypesList = state.nodeTypesList;
      if (
        nodeToDelete.isNodeType &&
        nodeToDelete.title &&
        updatedNodeTypesList.includes(nodeToDelete.title)
      ) {
        updatedNodeTypesList = updatedNodeTypesList.filter(
          (title) => title !== nodeToDelete.title
        );
        saveToLocalStorage("nodeTypesList", updatedNodeTypesList);
      }

      if (nodeToDelete.parentId && updatedNodes[nodeToDelete.parentId]) {
        updatedNodes[nodeToDelete.parentId] = {
          ...updatedNodes[nodeToDelete.parentId],
          children: updatedNodes[nodeToDelete.parentId].children.filter(
            (childId) => childId !== id
          ),
        };
      }

      // Delete all nodes in the list
      nodesToDelete.forEach((nodeId) => {
        delete updatedNodes[nodeId];
      });

      saveToLocalStorage("nodes", updatedNodes);
      saveToLocalStorage("relationships", updatedRelationships);

      return {
        nodes: updatedNodes,
        relationships: updatedRelationships,
        nodeTypesList: updatedNodeTypesList,
        selectedNodeId:
          state.selectedNodeId === id ? null : state.selectedNodeId,
      };
    });
  },

  toggleNodeExpansion: (id) => {
    set((state) => {
      if (!state.nodes[id]) return state;

      const updatedNodes = {
        ...state.nodes,
        [id]: {
          ...state.nodes[id],
          isExpanded: !state.nodes[id].isExpanded,
        },
      };

      saveToLocalStorage("nodes", updatedNodes);
      return { nodes: updatedNodes };
    });
  },

  moveNode: (nodeId, newParentId) => {
    set((state) => {
      const node = state.nodes[nodeId];
      if (!node) return state;

      // Prevent moving a node to its own descendant
      if (newParentId) {
        let currentParent = newParentId;
        while (currentParent) {
          if (currentParent === nodeId) return state; // Circular reference
          currentParent = state.nodes[currentParent]?.parentId || null;
        }
      }

      const updatedNodes = { ...state.nodes };

      // Remove node from old parent's children
      if (node.parentId && updatedNodes[node.parentId]) {
        updatedNodes[node.parentId] = {
          ...updatedNodes[node.parentId],
          children: updatedNodes[node.parentId].children.filter(
            (id) => id !== nodeId
          ),
        };
      }

      // Add node to new parent's children
      if (newParentId && updatedNodes[newParentId]) {
        updatedNodes[newParentId] = {
          ...updatedNodes[newParentId],
          children: [...updatedNodes[newParentId].children, nodeId],
        };
      }

      // Update node's parent
      updatedNodes[nodeId] = {
        ...updatedNodes[nodeId],
        parentId: newParentId,
      };

      saveToLocalStorage("nodes", updatedNodes);
      return { nodes: updatedNodes };
    });
  },

  addRelationship: (relationshipData) => {
    // Handle multiple target IDs
    const targetIds = Array.isArray(relationshipData.targetId)
      ? relationshipData.targetId
      : [relationshipData.targetId];

    const createdIds = [];

    targetIds.forEach((targetId) => {
      const id = uuidv4();
      const newRelationship = {
        id,
        sourceId: relationshipData.sourceId,
        targetId: targetId,
        type: relationshipData.type,
        categoryType: relationshipData.categoryType,
        description: relationshipData.description,
        direction: relationshipData.direction || "outgoing",
      };

      createdIds.push(id);

      set((state) => {
        const updatedRelationships = {
          ...state.relationships,
          [id]: newRelationship,
        };

        saveToLocalStorage("relationships", updatedRelationships);
        return { relationships: updatedRelationships };
      });
    });

    return createdIds;
  },

  updateRelationship: (id, updates) => {
    set((state) => {
      if (!state.relationships[id]) return state;

      const updatedRelationships = {
        ...state.relationships,
        [id]: { ...state.relationships[id], ...updates },
      };

      saveToLocalStorage("relationships", updatedRelationships);
      return { relationships: updatedRelationships };
    });
  },

  deleteRelationship: (id) => {
    set((state) => {
      if (!state.relationships[id]) return state;

      const updatedRelationships = { ...state.relationships };
      delete updatedRelationships[id];

      saveToLocalStorage("relationships", updatedRelationships);
      return { relationships: updatedRelationships };
    });
  },

  setSelectedNodeId: (id) => {
    set({ selectedNodeId: id });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  addNodeTypeToList: (nodeTitle) => {
    set((state) => {
      if (!nodeTitle || state.nodeTypesList.includes(nodeTitle)) return state;

      const updatedNodeTypesList = [...state.nodeTypesList, nodeTitle];
      saveToLocalStorage("nodeTypesList", updatedNodeTypesList);
      return { nodeTypesList: updatedNodeTypesList };
    });
  },

  removeNodeTypeFromList: (nodeTitle) => {
    set((state) => {
      if (!nodeTitle || !state.nodeTypesList.includes(nodeTitle)) return state;

      const updatedNodeTypesList = state.nodeTypesList.filter(
        (title) => title !== nodeTitle
      );
      saveToLocalStorage("nodeTypesList", updatedNodeTypesList);
      return { nodeTypesList: updatedNodeTypesList };
    });
  },
}));
