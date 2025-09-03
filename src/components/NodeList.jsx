import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { NodeItem } from "./NodeItem";
import { InlineNodeForm } from "./InlineNodeForm";
import { NodeDetailsForm } from "./NodeDetailsForm";
import { useStore } from "../store";

export const NodeList = () => {
  const { nodes, searchQuery, addNode, updateNode, addRelationship } =
    useStore();
  const [showInlineNodeForm, setShowInlineNodeForm] = useState(false);
  const [showNodeDetailsForm, setShowNodeDetailsForm] = useState(false);
  const [nodeFormPosition, setNodeFormPosition] = useState({ x: 0, y: 0 });
  const [nodeDetailsFormPosition, setNodeDetailsFormPosition] = useState({
    x: 0,
    y: 0,
  });
  const [nodeParentId, setNodeParentId] = useState(null);
  const [nodeLevel, setNodeLevel] = useState(0);
  const [editingNode, setEditingNode] = useState(null);
  const [nodeDetailsFormState, setNodeDetailsFormState] = useState({
    sourceId: null,
    targetId: null,
    type: "relatesTo",
    categoryType: "",
    description: "",
    direction: "outgoing",
  });
  const [pendingNodeForRelationship, setPendingNodeForRelationship] =
    useState(null);
  const containerRef = useRef(null);

  // Get root nodes (nodes with no parent)
  const rootNodes = Object.values(nodes).filter(
    (node) => node.parentId === null
  );

  // Filter nodes based on search query
  const filteredNodes = searchQuery
    ? Object.values(nodes).filter((node) =>
        node.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : rootNodes;

  const handleContainerClick = (e) => {
    // Don't trigger if clicking on existing nodes or their buttons
    if (
      e.target.closest(".node-item") ||
      e.target.closest("button") ||
      e.target.closest("input") ||
      e.target.closest("textarea")
    ) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top + containerRef.current.scrollTop;

    setNodeFormPosition({ x, y });
    setNodeParentId(null);
    setNodeLevel(0);
    setEditingNode(null);
    setShowInlineNodeForm(true);
    setShowNodeDetailsForm(false);
  };

  const handleAddChild = (parentId, level, targetY) => {
    setNodeFormPosition({ x: (level + 1) * 24 + 8, y: targetY });
    setNodeParentId(parentId);
    setNodeLevel(level + 1);
    setEditingNode(null);
    setShowInlineNodeForm(true);
    setShowNodeDetailsForm(false);
  };

  const getNodeTree = (id, nodes) => {
    const node = nodes[id];
    if (!node) return null;

    return {
      id: node.id,
      title: node.title,
      content: node.content,
      nodeType: node.nodeType,
      isNodeType: node.isNodeType,
      parentId: node.parentId,
      // recursively build children
      childNodes: node.children
        .map((childId) => getNodeTree(childId, nodes))
        .filter(Boolean),
    };
  };

  const handleEdit = (node, position) => {
    const fullNode = getNodeTree(node.id, nodes);
    setNodeFormPosition(position);
    setEditingNode(fullNode);
    setNodeParentId(null);
    setNodeLevel(0);
    setShowInlineNodeForm(true);
    setShowNodeDetailsForm(false);
  };

  const handleCreateNewNodeRequest = (
    nodeType,
    position,
    sourceId,
    currentRelationshipData
  ) => {
    // Store the current relationship data for later use
    setPendingNodeForRelationship({
      sourceId,
      ...currentRelationshipData,
      nodeType, // 'parent' or 'child'
    });

    // Set up the node form
    setNodeFormPosition({ x: position.x, y: position.y + 50 }); // Offset slightly
    setNodeParentId(nodeType === "child" ? sourceId : null);
    setNodeLevel(nodeType === "child" ? 1 : 0);
    setEditingNode(null);
    setShowInlineNodeForm(true);
    // Keep relationship form open - do not close it
  };

  const handleFormSubmit = (data) => {
    let newNodeId;

    if (editingNode) {
      // Update node with everything InlineNodeForm provided
      updateNode(editingNode.id, data);
      newNodeId = editingNode.id;
    } else {
      // Add node, forwarding all data (including parentId + childNodes)
      newNodeId = addNode({
        ...data,
        parentId: data.parentId || nodeParentId, // fallback if form didn’t send parentId
      });
    }
    // If this node was created for a relationship, update the relationship form
    if (pendingNodeForRelationship && newNodeId) {
      setNodeDetailsFormState((prev) => ({
        ...prev,
        targetId: newNodeId,
        type: pendingNodeForRelationship.type,
        categoryType: pendingNodeForRelationship.categoryType,
        description: pendingNodeForRelationship.description,
        direction: pendingNodeForRelationship.direction,
      }));
      setPendingNodeForRelationship(null);
    }

    setShowInlineNodeForm(false);
    setEditingNode(null);
    setNodeParentId(null);
    setNodeLevel(0);
  };

  const handleFormCancel = () => {
    setShowInlineNodeForm(false);
    setEditingNode(null);
    setNodeParentId(null);
    setNodeLevel(0);
  };

  // Relationship Control
  const handleAddDetails = (sourceId, position) => {
    setNodeDetailsFormPosition(position);
    setNodeDetailsFormState({
      sourceId,
      targetId: null,
      type: "relatesTo",
      categoryType: "",
      description: "",
      direction: "outgoing",
    });
    setShowNodeDetailsForm(true);
    setShowInlineNodeForm(false);
  };

  const handleNodeDetailsFormSubmit = (data) => {
    if (nodeDetailsFormState.sourceId) {
      addRelationship({
        sourceId: nodeDetailsFormState.sourceId,
        targetId: data.targetId,
        type: data.type,
        categoryType: data.categoryType,
        description: data.relationDescription,
        direction: data.direction,
      });
      updateNode(nodeDetailsFormState.sourceId, {
        description: data.nodeDescription,
        isNodeType: data.isNodeType,
      });
    }

    setShowNodeDetailsForm(false);
    setNodeDetailsFormState({
      sourceId: null,
      targetId: null,
      type: "relatesTo",
      categoryType: "",
      description: "",
      direction: "outgoing",
    });
  };

  const handleNodeDetailsFormCancel = () => {
    setShowNodeDetailsForm(false);
    setNodeDetailsFormState({
      sourceId: null,
      targetId: null,
      type: "relatesTo",
      categoryType: "",
      description: "",
      direction: "outgoing",
    });
    setPendingNodeForRelationship(null);
  };

  if (Object.keys(nodes).length === 0 && !showInlineNodeForm) {
    return (
      <motion.div
        ref={containerRef}
        onClick={handleContainerClick}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center h-64 text-gray-500 cursor-text hover:bg-gray-50 rounded-lg transition-colors relative"
      >
        <p className="mb-2">No nodes yet.</p>
        <p className="text-sm">Click anywhere to create your first node.</p>
      </motion.div>
    );
  }

  if (searchQuery && filteredNodes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center h-64 text-gray-500"
      >
        <p className="mb-2">No results found.</p>
        <p className="text-sm">Try a different search term.</p>
      </motion.div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="mt-2 relative min-h-96 cursor-text"
      onClick={handleContainerClick}
    >
      {showInlineNodeForm && (
        <InlineNodeForm
          position={nodeFormPosition}
          parentId={nodeParentId}
          level={nodeLevel}
          node={editingNode}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      )}

      {showNodeDetailsForm && (
        <NodeDetailsForm
          position={nodeDetailsFormPosition}
          sourceId={nodeDetailsFormState.sourceId}
          targetId={nodeDetailsFormState.targetId}
          initialShowFullForm={true}
          onSubmit={handleNodeDetailsFormSubmit}
          onCancel={handleNodeDetailsFormCancel}
          onCreateNewNodeRequest={handleCreateNewNodeRequest}
        />
      )}

      <div className="space-y-1">
        {searchQuery
          ? filteredNodes.map((node) => (
              <NodeItem
                key={node.id}
                node={node}
                level={0}
                onAddChild={handleAddChild}
                onEdit={handleEdit}
                onAddDetails={handleAddDetails}
              />
            ))
          : rootNodes.map((node) => (
              <NodeItem
                key={node.id}
                node={node}
                level={0}
                onAddChild={handleAddChild}
                onEdit={handleEdit}
                onAddDetails={handleAddDetails}
              />
            ))}
      </div>
    </div>
  );
};
