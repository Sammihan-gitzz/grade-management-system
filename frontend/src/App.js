import React, { useState, useEffect } from "react";
import "./App.css";
import {
  BookOpen,
  User,
  LogOut,
  GraduationCap,
  TrendingUp,
  Users,
  CheckCircle,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Lock,
  Settings,
  Bell,
  Search,
  Filter,
  Download,
  Upload,
  Plus,
  Edit3,
  Save,
  X,
  Menu,
  Home,
  BarChart3,
} from "lucide-react";

const API_URL = process.env.REACT_APP_BACKEND_URL || "";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState(null);
  const [faculty, setFaculty] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Dashboard state
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [students, setStudents] = useState([]);
  const [editingMarks, setEditingMarks] = useState({});
  const [saveMessage, setSaveMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Grade range filter state
  const [minGrade, setMinGrade] = useState("");
  const [maxGrade, setMaxGrade] = useState("");
  const [isFilterActive, setIsFilterActive] = useState(false);

  // Check for existing token on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedFaculty = localStorage.getItem("faculty");
    if (savedToken && savedFaculty) {
      setToken(savedToken);
      setFaculty(JSON.parse(savedFaculty));
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Login failed");
      }

      const data = await response.json();
      setToken(data.token);
      setFaculty(data.faculty);
      setIsLoggedIn(true);
      localStorage.setItem("token", data.token);
      localStorage.setItem("faculty", JSON.stringify(data.faculty));
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setToken(null);
    setFaculty(null);
    setEmail("");
    setPassword("");
    setSelectedClass("");
    setSelectedSubject("");
    setStudents([]);
    localStorage.removeItem("token");
    localStorage.removeItem("faculty");
  };

  const fetchStudents = async (className, subject, useFilter = false) => {
    if (!className || !subject) return;

    setLoading(true);
    try {
      let url = `${API_URL}/api/students?class_name=${encodeURIComponent(
        className
      )}&subject=${encodeURIComponent(subject)}`;
      
      // Use filter endpoint if filter is active
      if (useFilter && (minGrade !== "" || maxGrade !== "")) {
        url = `${API_URL}/api/students/filter?class_name=${encodeURIComponent(
          className
        )}&subject=${encodeURIComponent(subject)}`;
        
        if (minGrade !== "") {
          url += `&min_grade=${encodeURIComponent(minGrade)}`;
        }
        if (maxGrade !== "") {
          url += `&max_grade=${encodeURIComponent(maxGrade)}`;
        }
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }

      const data = await response.json();
      setStudents(data);

      // Initialize editing marks
      const initialMarks = {};
      data.forEach((item) => {
        initialMarks[item.student.id] = {
          ct1: item.marks?.ct1 ?? "",
          insem: item.marks?.insem ?? "",
          ct2: item.marks?.ct2 ?? "",
        };
      });
      setEditingMarks(initialMarks);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClassChange = (className) => {
    setSelectedClass(className);
    setSelectedSubject("");
    setStudents([]);
    // Clear filter when class changes
    setMinGrade("");
    setMaxGrade("");
    setIsFilterActive(false);
  };

  const handleSubjectChange = (subject) => {
    setSelectedSubject(subject);
    // Clear filter when subject changes
    setMinGrade("");
    setMaxGrade("");
    setIsFilterActive(false);
    fetchStudents(selectedClass, subject, false);
  };

  const handleMarksChange = (studentId, field, value) => {
    setEditingMarks((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value,
      },
    }));
  };

  const calculateTotal = (marks) => {
    const ct1 = parseFloat(marks.ct1) || 0;
    const insem = parseFloat(marks.insem) || 0;
    const ct2 = parseFloat(marks.ct2) || 0;
    return ct1 + insem + ct2;
  };

  const handleSaveMarks = async (studentId) => {
    setSaveMessage("");
    const marks = editingMarks[studentId];

    try {
      const response = await fetch(`${API_URL}/api/marks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          student_id: studentId,
          class_name: selectedClass,
          subject: selectedSubject,
          ct1: marks.ct1 !== "" ? parseFloat(marks.ct1) : null,
          insem: marks.insem !== "" ? parseFloat(marks.insem) : null,
          ct2: marks.ct2 !== "" ? parseFloat(marks.ct2) : null,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to save marks");
      }

      setSaveMessage("Marks saved successfully!");
      setTimeout(() => setSaveMessage(""), 3000);

      // Refresh the students list
      fetchStudents(selectedClass, selectedSubject);
    } catch (error) {
      setSaveMessage(`Error: ${error.message}`);
    }
  };

  // Get unique classes from faculty assignments
  const getClasses = () => {
    if (!faculty) return [];
    const classes = [...new Set(faculty.assignments.map((a) => a.class_name))];
    return classes;
  };

  // Get subjects for selected class
  const getSubjectsForClass = (className) => {
    if (!faculty || !className) return [];
    return faculty.assignments
      .filter((a) => a.class_name === className)
      .map((a) => a.subject);
  };

  // Grade range filter functions
  const handleApplyFilter = () => {
    if (selectedClass && selectedSubject) {
      setIsFilterActive(true);
      fetchStudents(selectedClass, selectedSubject, true);
    }
  };

  const handleClearFilter = () => {
    setMinGrade("");
    setMaxGrade("");
    setIsFilterActive(false);
    if (selectedClass && selectedSubject) {
      fetchStudents(selectedClass, selectedSubject, false);
    }
  };

  const handleFilterChange = (field, value) => {
    if (field === "min") {
      setMinGrade(value);
    } else {
      setMaxGrade(value);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative z-10 bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 w-full max-w-md border border-white/20">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl mb-6 shadow-lg">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">EduGrade</h1>
            <p className="text-white/80 text-lg">Faculty Portal</p>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto mt-4 rounded-full"></div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-white/90">
                Email Address
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/60" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 backdrop-blur-sm"
                  placeholder="faculty@university.edu"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-white/90">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/60" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 backdrop-blur-sm"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="bg-red-500/20 border border-red-400/30 text-red-100 px-4 py-3 rounded-xl backdrop-blur-sm flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-8 p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
            <div className="flex items-center space-x-2 mb-4">
              <BookOpen className="w-5 h-5 text-white/80" />
              <p className="text-sm font-semibold text-white/90">
                Demo Credentials
              </p>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center text-white/70">
                <span>Dr. Rajesh Kumar</span>
                <span className="font-mono">rajesh@university.edu</span>
              </div>
              <div className="flex justify-between items-center text-white/70">
                <span>Dr. Priya Sharma</span>
                <span className="font-mono">priya@university.edu</span>
              </div>
              <div className="flex justify-between items-center text-white/70">
                <span>Prof. Amit Verma</span>
                <span className="font-mono">amit@university.edu</span>
              </div>
              <div className="text-center text-white/60 mt-3">
                <span className="font-mono">Password: password123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu className="w-6 h-6 text-gray-600" />
              </button>

              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    EduGrade
                  </h1>
                  <p className="text-sm text-gray-600">
                    Welcome back, {faculty?.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Search Bar */}
              <div className="hidden md:flex items-center space-x-2 bg-gray-100 rounded-xl px-4 py-2">
                <Search className="w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm placeholder-gray-500"
                />
              </div>

              {/* Notifications */}
              <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
              </button>

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Settings className="w-5 h-5 text-gray-600" />
              </button>

              {/* User Menu */}
              <div className="flex items-center space-x-3 bg-gray-50 rounded-xl px-4 py-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-800">
                    {faculty?.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {faculty?.employee_id}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Classes
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {getClasses().length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Subjects
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {faculty?.assignments.length || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Students Managed
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {students.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Faculty Assignments Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Your Assignments
              </h2>
              <p className="text-gray-600">
                Classes and subjects you're currently teaching
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {faculty?.assignments.map((assignment, index) => (
              <div
                key={index}
                className="group relative bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                </div>
                <h3 className="text-lg font-bold text-blue-900 mb-2">
                  {assignment.subject}
                </h3>
                <p className="text-blue-700 font-medium">
                  {assignment.class_name}
                </p>
                <div className="mt-4 flex items-center text-sm text-blue-600">
                  <Users className="w-4 h-4 mr-1" />
                  <span>Active Class</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Class and Subject Selection */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl flex items-center justify-center">
              <Filter className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Select Class & Subject
              </h2>
              <p className="text-gray-600">
                Choose the class and subject to manage grades
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Select Class
              </label>
              <div className="relative">
                <select
                  value={selectedClass}
                  onChange={(e) => handleClassChange(e.target.value)}
                  className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 appearance-none cursor-pointer"
                >
                  <option value="">-- Choose a class --</option>
                  {getClasses().map((className) => (
                    <option key={className} value={className}>
                      {className}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Select Subject
              </label>
              <div className="relative">
                <select
                  value={selectedSubject}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  disabled={!selectedClass}
                  className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 appearance-none cursor-pointer disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">-- Choose a subject --</option>
                  {getSubjectsForClass(selectedClass).map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Grade Range Filter */}
        {selectedClass && selectedSubject && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <Filter className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Grade Range Filter
                </h2>
                <p className="text-gray-600">
                  Filter students by their total marks range
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Minimum Grade
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="130"
                    step="0.5"
                    value={minGrade}
                    onChange={(e) => handleFilterChange("min", e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300"
                    placeholder="e.g., 60"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Maximum Grade
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="130"
                    step="0.5"
                    value={maxGrade}
                    onChange={(e) => handleFilterChange("max", e.target.value)}
                    className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300"
                    placeholder="e.g., 100"
                  />
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleApplyFilter}
                  disabled={minGrade === "" && maxGrade === ""}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 px-6 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] shadow-lg flex items-center justify-center space-x-2"
                >
                  <Filter className="w-5 h-5" />
                  <span>Apply Filter</span>
                </button>
                
                {isFilterActive && (
                  <button
                    onClick={handleClearFilter}
                    className="bg-gray-500 text-white py-4 px-6 rounded-xl font-semibold hover:bg-gray-600 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg flex items-center justify-center space-x-2"
                  >
                    <X className="w-5 h-5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {isFilterActive && (
              <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-sm font-medium text-orange-800">
                    Filter Active: 
                    {minGrade !== "" && ` Min: ${minGrade}`}
                    {minGrade !== "" && maxGrade !== "" && " | "}
                    {maxGrade !== "" && ` Max: ${maxGrade}`}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-4 text-sm text-gray-600">
              <p className="mb-2">
                <strong>Grade Range Examples:</strong>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>Excellent: 90-130 marks</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span>Good: 70-89 marks</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span>Average: 50-69 marks</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span>Below Average: 0-49 marks</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Students and Marks Table */}
        {selectedClass && selectedSubject && (
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-8 space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Student Marks - {selectedSubject}
                    {isFilterActive && (
                      <span className="ml-3 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                        <Filter className="w-4 h-4 mr-1" />
                        Filtered
                      </span>
                    )}
                  </h2>
                  <p className="text-gray-600">
                    {selectedClass}
                    {isFilterActive && (
                      <span className="ml-2 text-orange-600">
                        • Showing {students.length} student{students.length !== 1 ? 's' : ''}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="hidden sm:flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span>CT1 (30)</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>Insem (30)</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    <span>CT2 (70)</span>
                  </div>
                </div>

                {saveMessage && (
                  <div
                    className={`px-4 py-2 rounded-xl flex items-center space-x-2 ${
                      saveMessage.includes("Error")
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : "bg-green-50 text-green-700 border border-green-200"
                    }`}
                  >
                    {saveMessage.includes("Error") ? (
                      <AlertCircle className="w-4 h-4" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    <span className="text-sm font-medium">{saveMessage}</span>
                  </div>
                )}
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-4" />
                <p className="text-gray-600">Loading students...</p>
              </div>
            ) : students.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  {isFilterActive ? "No Students Match Filter" : "No Students Found"}
                </h3>
                <p className="text-gray-500">
                  {isFilterActive 
                    ? `No students found with grades between ${minGrade !== "" ? minGrade : "0"} and ${maxGrade !== "" ? maxGrade : "130"}.`
                    : "No students found for this class-subject combination."
                  }
                </p>
                {isFilterActive && (
                  <button
                    onClick={handleClearFilter}
                    className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    Clear Filter
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 rounded-tl-2xl">
                        Student ID
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        Name
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                        CT1
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                        Insem
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                        CT2
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                        Total
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 rounded-tr-2xl">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {students
                      .filter(
                        (item) =>
                          searchTerm === "" ||
                          item.student.name
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()) ||
                          item.student.student_id
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase())
                      )
                      .map((item, index) => {
                        const marks = editingMarks[item.student.id] || {};
                        const total = calculateTotal(marks);
                        return (
                          <tr
                            key={item.student.id}
                            className="hover:bg-gray-50 transition-colors duration-200"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                                  <span className="text-white text-xs font-bold">
                                    {item.student.student_id.slice(-2)}
                                  </span>
                                </div>
                                <span className="font-semibold text-gray-800">
                                  {item.student.student_id}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-gray-700 font-medium">
                                {item.student.name}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <input
                                type="number"
                                min="0"
                                max="30"
                                step="0.5"
                                value={marks.ct1}
                                onChange={(e) =>
                                  handleMarksChange(
                                    item.student.id,
                                    "ct1",
                                    e.target.value
                                  )
                                }
                                className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                placeholder="-"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <input
                                type="number"
                                min="0"
                                max="30"
                                step="0.5"
                                value={marks.insem}
                                onChange={(e) =>
                                  handleMarksChange(
                                    item.student.id,
                                    "insem",
                                    e.target.value
                                  )
                                }
                                className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                placeholder="-"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <input
                                type="number"
                                min="0"
                                max="70"
                                step="0.5"
                                value={marks.ct2}
                                onChange={(e) =>
                                  handleMarksChange(
                                    item.student.id,
                                    "ct2",
                                    e.target.value
                                  )
                                }
                                className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                                placeholder="-"
                              />
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span
                                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                                  total >= 100
                                    ? "bg-green-100 text-green-800"
                                    : total >= 80
                                    ? "bg-blue-100 text-blue-800"
                                    : total >= 60
                                    ? "bg-yellow-100 text-yellow-800"
                                    : total > 0
                                    ? "bg-red-100 text-red-800"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {total > 0 ? total.toFixed(1) : "-"}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <button
                                onClick={() => handleSaveMarks(item.student.id)}
                                className="flex items-center space-x-1 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-medium text-sm transform hover:scale-105 active:scale-95"
                              >
                                <Save className="w-4 h-4" />
                                <span>Save</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {!selectedClass && !selectedSubject && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-blue-100 to-purple-100 rounded-3xl mb-6">
              <BookOpen className="w-12 h-12 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              Ready to Manage Grades?
            </h3>
            <p className="text-gray-600 text-lg mb-6 max-w-md mx-auto">
              Choose a class and subject from the dropdown above to view and
              manage student marks.
            </p>
            <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Select Class</span>
              <div className="w-8 h-px bg-gray-300"></div>
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Select Subject</span>
              <div className="w-8 h-px bg-gray-300"></div>
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Manage Grades</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
