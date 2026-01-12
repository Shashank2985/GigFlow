import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PostGig from './pages/PostGig';
import GigDetails from './pages/GigDetails';
import MyJobs from './pages/MyJobs';
import MyBids from './pages/MyBids';
import Profile from './pages/Profile';
import PublicProfile from './pages/PublicProfile';
import MessagesPage from './pages/MessagesPage';
import SavedJobs from './pages/SavedJobs';
import Navbar from './components/Navbar';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { checkAuth } from './store/auth.slice';
import { initiateSocketConnection, disconnectSocket, joinUserRoom, getSocket } from './socket';

function PrivateRoute({ children }) {
  const { user, isLoading } = useSelector((state) => state.auth);

  if (isLoading) return <div>Loading...</div>;

  return user ? children : <Navigate to="/login" />;
}

function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      initiateSocketConnection();
      joinUserRoom(user._id);

      const socket = getSocket();
      if (socket) {
        socket.on('hire_notification', (data) => {
          toast.success(data.message, {
            position: "top-center",
            autoClose: 10000, // Long duration
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            theme: "colored",
          });
        });
      }

      return () => {
        disconnectSocket();
      }
    }
  }, [user]);

  return (
    <Router>
      <div className="min-h-screen bg-[#f2f7f2]">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/post-gig"
              element={
                <PrivateRoute>
                  <PostGig />
                </PrivateRoute>
              }
            />
            <Route
              path="/gigs/:id"
              element={
                <PrivateRoute>
                  <GigDetails />
                </PrivateRoute>
              }
            />
            <Route
              path="/my-jobs"
              element={
                <PrivateRoute>
                  <MyJobs />
                </PrivateRoute>
              }
            />
            <Route
              path="/my-bids"
              element={
                <PrivateRoute>
                  <MyBids />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile/:id"
              element={
                <PrivateRoute>
                  <PublicProfile />
                </PrivateRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <PrivateRoute>
                  <MessagesPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/saved-jobs"
              element={
                <PrivateRoute>
                  <SavedJobs />
                </PrivateRoute>
              }
            />
          </Routes>
        </div>
        <ToastContainer />
      </div>
    </Router >
  );
}

export default App;
