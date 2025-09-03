export const NODE_TYPE_OPTIONS = [
  { value: "topic", label: "Topic" },
  { value: "problem-issue", label: "Problem/Issue" },
  {
    value: "method-paradigm-social-system",
    label: "Method/Paradigm/Social System",
  },
  {
    value: "document",
    label: "Document",
    children: [{ value: "research-paper", label: "Research Paper" }],
  },
  {
    value: "person",
    label: "Person",
    children: [
      {
        value: "role",
        label: "Role",
        children: [
          {
            value: "trainer",
            label: "Trainer",
            children: [],
          },
        ],
      },
    ],
  },
  { value: "group", label: "Group" },
  { value: "network", label: "Network" },
  { value: "organisation", label: "Organisation" },
  { value: "sector", label: "Sector" },
  { value: "service", label: "Service" },
  { value: "product", label: "Product" },
  { value: "event", label: "Event" },
  {
    value: "media-item",
    label: "Media Item",
    children: [
      { value: "article", label: "Article" },
      { value: "document", label: "Document" },
      { value: "wiki-page", label: "Wiki Page" },
      { value: "book", label: "Book" },
      { value: "research-paper", label: "Research Paper" },
      { value: "image-file", label: "Image File" },
      { value: "video", label: "Video" },
      { value: "website-url", label: "Website/URL" },
      { value: "communication-channel", label: "Communication Channel" },
    ],
  },
  {
    value: "location",
    label: "Location",
    children: [
      { value: "global", label: "Global" },
      { value: "continent", label: "Continent" },
      { value: "country", label: "Country" },
      { value: "city-town-village", label: "City/Town/Village" },
      { value: "area", label: "Area" },
    ],
  },
];

// Helper function to flatten options for select dropdown
export const getFlattenedNodeTypeOptions = () => {
  const flattened = [];

  NODE_TYPE_OPTIONS.forEach((option) => {
    flattened.push({ value: option.value, label: option.label });

    // if (option.children) {
    //   option.children.forEach((child) => {
    //     flattened.push({
    //       value: child.value,
    //       label: `  ${child.label}`, // Indented to show hierarchy
    //     });
    //   });
    // }
  });

  return flattened;
};
