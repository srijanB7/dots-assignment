// mockData.ts
export interface Person {
  id: number;
  name: string;
  status: string;
  avatar: string;
  statusColor: string;
  type: 'person';
}

export interface FileItem {
  id: number;
  name: string;
  location: string;
  edited: string;
  type: 'file';
}

export interface SearchResults {
  people: Person[];
  files: FileItem[];
}

// Mock data for search results
export const mockResults: SearchResults = {
  people: [
    {
      id: 1,
      name: "Caroline Dribsson",
      status: "Unactivated",
      avatar: "/diverse-woman-smiling.png",
      statusColor: "bg-red-500",
      type: 'person'
    },
    {
      id: 2,
      name: "Adam Cadribean",
      status: "Active 1w ago",
      avatar: "/professional-man.png",
      statusColor: "bg-yellow-500",
      type: 'person'
    },
    {
      id: 3,
      name: "Margareth Cendribgssen",
      status: "Active 1w ago",
      avatar: "/professional-woman.png",
      statusColor: "bg-yellow-500",
      type: 'person'
    },
  ],
  files: [
    {
      id: 1,
      name: "final_dribbble_presentation.jpg",
      location: "in Presentations",
      edited: "Edited 1w ago",
      type: 'file'
    },
    {
      id: 2,
      name: "project_mockups.sketch",
      location: "in Design Files",
      edited: "Edited 2d ago",
      type: 'file'
    },
  ],
};

// Simulate API call with promise
export const fetchSearchResults = (query: string): Promise<SearchResults> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (!query.trim()) {
        resolve({ people: [], files: [] });
        return;
      }
      
      const lowercaseQuery = query.toLowerCase();
      
      // Filter people
      const filteredPeople = mockResults.people.filter(person => 
        person.name.toLowerCase().includes(lowercaseQuery) ||
        person.status.toLowerCase().includes(lowercaseQuery)
      );
      
      // Filter files
      const filteredFiles = mockResults.files.filter(file => 
        file.name.toLowerCase().includes(lowercaseQuery) ||
        file.location.toLowerCase().includes(lowercaseQuery) ||
        file.edited.toLowerCase().includes(lowercaseQuery)
      );
      
      resolve({
        people: filteredPeople,
        files: filteredFiles
      });
    }, 500); // Simulate network delay
  });
};