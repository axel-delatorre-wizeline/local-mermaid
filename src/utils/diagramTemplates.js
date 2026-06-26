// Starter skeletons for File > New, keyed by diagram type (FR-02 / US-03).

export const DIAGRAM_TEMPLATES = {
  flowchart: `flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Do the thing]
    B -->|No| D[Stop]
    C --> D
`,
  sequenceDiagram: `sequenceDiagram
    participant A as Alice
    participant B as Bob
    A->>B: Hello Bob, how are you?
    B-->>A: I am good thanks!
`,
  classDiagram: `classDiagram
    class Animal {
        +String name
        +int age
        +makeSound()
    }
    class Dog {
        +fetch()
    }
    Animal <|-- Dog
`,
  'stateDiagram-v2': `stateDiagram-v2
    [*] --> Idle
    Idle --> Running : start
    Running --> Idle : stop
    Running --> [*] : finish
`,
  gantt: `gantt
    title Project Plan
    dateFormat YYYY-MM-DD
    section Phase 1
    Research      :a1, 2026-01-01, 7d
    Design        :a2, after a1, 5d
    section Phase 2
    Build         :a3, after a2, 10d
`,
  erDiagram: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    CUSTOMER {
        string name
        string email
    }
    ORDER {
        int id
        date created
    }
`,
  pie: `pie title Favorite Fruits
    "Apples" : 45
    "Bananas" : 25
    "Cherries" : 30
`,
  mindmap: `mindmap
  root((Project))
    Planning
      Goals
      Scope
    Execution
      Build
      Test
    Launch
`,
};

// Human-readable labels for the New File picker.
export const DIAGRAM_TYPE_LABELS = {
  flowchart: 'Flowchart',
  sequenceDiagram: 'Sequence',
  classDiagram: 'Class',
  'stateDiagram-v2': 'State',
  gantt: 'Gantt',
  erDiagram: 'Entity Relationship',
  pie: 'Pie Chart',
  mindmap: 'Mindmap',
};

// FR-13 (partial / MVP helper): detect diagram type from first non-empty line.
export function detectDiagramType(content) {
  const firstLine = (content || '')
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 0 && !l.startsWith('%%'));

  if (!firstLine) return 'unknown';

  const lower = firstLine.toLowerCase();
  if (lower.startsWith('flowchart') || lower.startsWith('graph')) return 'flowchart';
  if (lower.startsWith('sequencediagram')) return 'sequence';
  if (lower.startsWith('classdiagram')) return 'class';
  if (lower.startsWith('statediagram')) return 'state';
  if (lower.startsWith('gantt')) return 'gantt';
  if (lower.startsWith('erdiagram')) return 'er';
  if (lower.startsWith('pie')) return 'pie';
  if (lower.startsWith('mindmap')) return 'mindmap';
  if (lower.startsWith('journey')) return 'journey';
  if (lower.startsWith('gitgraph')) return 'gitgraph';
  return 'unknown';
}
