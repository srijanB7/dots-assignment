import { useState, useEffect, useCallback } from "react";
import { cn } from "./lib/utils";
import {
  Search,
  Paperclip,
  User,
  Settings,
  MessageCircle,
  List,
  File,
  Loader,
} from "lucide-react";
import { ShimmerItem } from "./components /Shimmer";
import {
  fetchSearchResults,
  type Person,
  type FileItem,
} from "./data/mockData";

interface Settings {
  files: boolean;
  people: boolean;
  chats: boolean;
  lists: boolean;
}

export default function SearchInterface() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [isReturning, setIsReturning] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    files: true,
    people: true,
    chats: false,
    lists: false,
  });
  const [searchResults, setSearchResults] = useState<{
    people: Person[];
    files: FileItem[];
  }>({
    people: [],
    files: [],
  });

  // Debounced search function
  const performSearch = useCallback(async (query: string) => {
    if (!query.trim()) return;

    try {
      const results = await fetchSearchResults(query);
      setSearchResults(results);
    } catch (error) {
      console.error("Search failed:", error);
      setSearchResults({ people: [], files: [] });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle search input changes with debouncing
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      setIsExpanded(true);
      setIsReturning(false);
      setIsLoading(true); 

      const timeoutId = setTimeout(() => {
        performSearch(searchQuery);
      }, 300); 

      return () => clearTimeout(timeoutId);
    } else {
      if (isExpanded) {
        setIsReturning(true);
        setTimeout(() => {
          setIsExpanded(false);
          setIsReturning(false);
        }, 100);
      }
      setSearchResults({ people: [], files: [] });
      setIsLoading(false);
    }
  }, [searchQuery, isExpanded, performSearch]);

  // Filter results based on settings
  const getFilteredResults = () => {
    const results = { ...searchResults };
    if (!settings.people) results.people = [];
    if (!settings.files) results.files = [];
    return results;
  };

  const filteredResults = getFilteredResults();
  const totalResults =
    filteredResults.people.length + filteredResults.files.length;

  // Get available tabs based on settings
  const getAvailableTabs = () => {
    const tabs = [];
    if (totalResults > 0)
      tabs.push({ id: "all", label: "All", count: totalResults });
    if (settings.files && filteredResults.files.length > 0) {
      tabs.push({
        id: "files",
        label: "Files",
        count: filteredResults.files.length,
        icon: <Paperclip className="w-4 h-4" />,
      });
    }
    if (settings.people && filteredResults.people.length > 0) {
      tabs.push({
        id: "people",
        label: "People",
        count: filteredResults.people.length,
        icon: <User className="w-4 h-4" />,
      });
    }
    if (settings.chats)
      tabs.push({
        id: "chats",
        label: "Chats",
        count: 0,
        icon: <MessageCircle className="w-4 h-4" />,
      });
    if (settings.lists)
      tabs.push({
        id: "lists",
        label: "Lists",
        count: 0,
        icon: <List className="w-4 h-4" />,
      });
    return tabs;
  };

  const availableTabs = getAvailableTabs();

  const clearSearch = () => {
    setSearchQuery("");
    setActiveTab("all");
    setShowSettings(false);
    setSearchResults({ people: [], files: [] });
  };

  const toggleSetting = (key: keyof Settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-gray-100 relative overflow-hidden">
      {/* Main search container */}
      <div
        className={cn(
          "w-full flex items-center justify-center transition-all ease-in-out",
          isExpanded
            ? "pt-8 min-h-screen items-start duration-300"
            : "min-h-screen duration-700",
          isReturning && "duration-700"
        )}
      >
        <div
          className={cn(
            "w-full max-w-2xl px-8 transition-all duration-500 ease-in-out"
          )}
        >
          {/* Search bar */}
          <div className="relative">
            <div
              className={cn(
                "bg-white rounded-2xl shadow-lg transition-all",
                isExpanded
                  ? "shadow-xl duration-300"
                  : "shadow-lg hover:shadow-xl duration-500 hover:scale-[1.02]",
                isReturning && "duration-700 scale-100"
              )}
            >
              <div className="flex items-center px-6 py-4">
                {isLoading ? <Loader className=" animate-spin w-6 h-6 text-gray-400"/> : <Search className="w-6 h-6 text-gray-400" />}
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Searching is easier"
                  className="flex-1 text-lg text-gray-700 placeholder-gray-400 bg-transparent outline-none ml-4"
                />
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="text-gray-400 hover:text-gray-600 underline ml-4 transition-colors"
                  >
                    Clear
                  </button>
                )}
                {!isExpanded && (
                  <div className="ml-4 flex items-center gap-2 text-gray-400">
                    <div className="w-6 h-6 border border-gray-300 rounded flex items-center justify-center text-xs">
                      S
                    </div>
                    <span className="text-sm">quick access</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Expanded search results */}
          {isExpanded && !isReturning && (
            <div
              className={cn(
                "mt-4 bg-white rounded-2xl shadow-xl transition-all duration-300",
                "animate-in slide-in-from-top-4 fade-in duration-300"
              )}
            >
              {/* Tabs and settings */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-6">
                  {availableTabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "flex items-center gap-2 pb-2 border-b-2 transition-colors",
                        activeTab === tab.id
                          ? "border-black text-black"
                          : "border-transparent text-gray-500 hover:text-gray-700"
                      )}
                    >
                      {tab.icon}
                      <span className="font-medium">{tab.label}</span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Settings className="w-5 h-5" />
                  </button>

                  {showSettings && (
                    <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 z-50 animate-in slide-in-from-top-2 fade-in">
                      <div className="p-4 space-y-4">
                        {Object.entries(settings).map(([key, value]) => (
                          <div
                            key={key}
                            className="flex items-center justify-between"
                          >
                            <div className="flex items-center gap-3">
                              {key === "files" && (
                                <Paperclip className="w-4 h-4 text-gray-400" />
                              )}
                              {key === "people" && (
                                <User className="w-4 h-4 text-gray-400" />
                              )}
                              {key === "chats" && (
                                <MessageCircle className="w-4 h-4 text-gray-400" />
                              )}
                              {key === "lists" && (
                                <List className="w-4 h-4 text-gray-400" />
                              )}
                              <span className="capitalize text-gray-700">
                                {key}
                              </span>
                            </div>
                            <button
                              onClick={() =>
                                toggleSetting(key as keyof Settings)
                              }
                              className={cn(
                                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                                value ? "bg-black" : "bg-gray-200"
                              )}
                            >
                              <span
                                className={cn(
                                  "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                                  value ? "translate-x-6" : "translate-x-1"
                                )}
                              />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Results content */}
              <div className="relative">
                {isLoading ? (
                  <div className="p-4 space-y-2">
                    {[...Array(4)].map((_, i) => (
                      <ShimmerItem
                        key={i}
                        type={i % 2 === 0 ? "person" : "file"}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
                    {/* People results */}
                    {(activeTab === "all" || activeTab === "people") &&
                      filteredResults.people.map((person) => (
                        <div
                          key={person.id}
                          className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <div className="relative">
                            <img
                              src={person.avatar || "/placeholder.svg"}
                              alt={person.name}
                              className="w-10 h-10 rounded-full"
                            />
                            <div
                              className={cn(
                                "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white",
                                person.statusColor
                              )}
                            />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {person.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {person.status}
                            </div>
                          </div>
                        </div>
                      ))}

                    {/* Files results */}
                    {(activeTab === "all" || activeTab === "files") &&
                      filteredResults.files.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <File className="w-5 h-5 text-gray-500" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {file.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {file.location} • {file.edited}
                            </div>
                          </div>
                        </div>
                      ))}

                    {/* ✅ only show if finished loading */}
                    {!isLoading && searchQuery && totalResults === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        No results found for "{searchQuery}"
                      </div>
                    )}

                    {!searchQuery && (
                      <div className="text-center py-8 text-gray-500">
                        Type something to search...
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
