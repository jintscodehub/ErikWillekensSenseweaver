import React from "react";
import { motion } from "framer-motion";
import { Edit, Link, ArrowLeft, ArrowRight } from "lucide-react";
import { useStore } from "../store";

export const NodeDetails = ({ onEdit, onAddRelationship }) => {
  const { nodes, relationships, selectedNodeId } = useStore();

  if (!selectedNodeId || !nodes[selectedNodeId]) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-md">
        <p className="text-gray-500 text-sm">Select a node to view details</p>
      </div>
    );
  }

  const node = nodes[selectedNodeId];

  // Get all relationships involving this node
  const nodeRelationships = Object.values(relationships).filter(
    (rel) => rel.sourceId === selectedNodeId || rel.targetId === selectedNodeId
  );

  // Group relationships by direction (outgoing vs. incoming)
  const outgoingRelationships = nodeRelationships.filter(
    (rel) => rel.sourceId === selectedNodeId
  );

  const incomingRelationships = nodeRelationships.filter(
    (rel) => rel.targetId === selectedNodeId
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full p-4 bg-white rounded-md shadow-sm overflow-y-auto"
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">
          About ({node.title})
        </h2>
        <div className="flex space-x-2">
          <button
            onClick={onEdit}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            title="Edit node"
          >
            <Edit size={18} className="text-gray-600" />
          </button>
          <button
            onClick={onAddRelationship}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            title="Add relationship"
          >
            <Link size={18} className="text-gray-600" />
          </button>
        </div>
      </div>

      {node.description && (
        <div className="mb-6 text-gray-700">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            Description
          </h3>
          <p className="whitespace-pre-wrap">{node.description}</p>
        </div>
      )}

      {(outgoingRelationships.length > 0 ||
        incomingRelationships.length > 0) && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            Relationships
          </h3>

          {outgoingRelationships.length > 0 && (
            <div className="mb-4">
              <h4 className="text-xs font-medium text-gray-400 mb-2 flex items-center">
                <ArrowRight size={14} className="mr-1" />
                Outgoing
              </h4>
              <ul className="space-y-2">
                {outgoingRelationships.map((rel) => {
                  const targetNode = nodes[rel.targetId];
                  if (!targetNode) return null;

                  return (
                    <li key={rel.id} className="p-2 bg-gray-50 rounded-md">
                      <div className="flex items-center">
                        <span className="text-sm font-medium">
                          {node.title}
                        </span>
                        <span className="mx-2 text-xs text-primary-600 font-medium">
                          {rel.type === "isFoundedBy"
                            ? "is founded by"
                            : rel.type === "isFounderOf"
                            ? "is founder of"
                            : rel.type === "isPartOf"
                            ? "is part of"
                            : rel.type === "contains"
                            ? "contains"
                            : rel.type === "relatesTo"
                            ? "relates to"
                            : rel.type === "dependsOn"
                            ? "depends on"
                            : rel.type === "supports"
                            ? "supports"
                            : ""}
                        </span>
                        <span className="text-sm font-medium">
                          {targetNode.title}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {incomingRelationships.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-gray-400 mb-2 flex items-center">
                <ArrowLeft size={14} className="mr-1" />
                Incoming
              </h4>
              <ul className="space-y-2">
                {incomingRelationships.map((rel) => {
                  const sourceNode = nodes[rel.sourceId];
                  if (!sourceNode) return null;

                  return (
                    <li key={rel.id} className="p-2 bg-gray-50 rounded-md">
                      <div className="flex items-center">
                        <span className="text-sm font-medium">
                          {sourceNode.title}
                        </span>
                        <span className="mx-2 text-xs text-secondary-600 font-medium">
                          {rel.type === "isFoundedBy"
                            ? "is founded by"
                            : rel.type === "isFounderOf"
                            ? "is founder of"
                            : rel.type === "isPartOf"
                            ? "is part of"
                            : rel.type === "contains"
                            ? "contains"
                            : rel.type === "relatesTo"
                            ? "relates to"
                            : rel.type === "dependsOn"
                            ? "depends on"
                            : "supports"}
                        </span>
                        <span className="text-sm font-medium">
                          {node.title}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {node.children.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            Sub-(node/space)
          </h3>
          <ul className="space-y-1">
            {node.children.map((childId) => {
              const childNode = nodes[childId];
              if (!childNode) return null;

              return (
                <li
                  key={childId}
                  className="py-1 px-2 hover:bg-gray-50 rounded-md"
                >
                  <span className="text-sm">{childNode.title}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </motion.div>
  );
};
