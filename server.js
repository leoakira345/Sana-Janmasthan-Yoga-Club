const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// In-memory database (Replace with actual database in production)
let applications = [];
let members = [];

let adminCredentials = {
    username: 'admin',
    password: 'sana2025'
};

let sessions = {};

// Helper function to generate session ID
function generateSessionId() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Routes

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Get all members (public)
app.get('/api/members', (req, res) => {
    const publicMembers = members.map(({ id, name, level, joinDate }) => ({
        id, name, level, joinDate
    }));
    res.json({ success: true, members: publicMembers });
});

// Submit admission application
app.post('/api/admission', (req, res) => {
    const { name, email, phone, age, experience, message } = req.body;
    
    if (!name || !email || !phone || !age || !experience) {
        return res.status(400).json({ 
            success: false, 
            message: 'All required fields must be filled' 
        });
    }

    const application = {
        id: Date.now(),
        name,
        email,
        phone,
        age,
        experience,
        message: message || '',
        status: 'pending',
        submittedAt: new Date().toISOString()
    };

    applications.push(application);
    
    res.json({ 
        success: true, 
        message: 'Application submitted successfully',
        applicationId: application.id
    });
});

// Admin login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    
    if (username === adminCredentials.username && password === adminCredentials.password) {
        const sessionId = generateSessionId();
        sessions[sessionId] = {
            username,
            loginTime: new Date().toISOString()
        };
        
        res.json({ 
            success: true, 
            message: 'Login successful',
            sessionId,
            username
        });
    } else {
        res.status(401).json({ 
            success: false, 
            message: 'Invalid credentials' 
        });
    }
});

// Admin logout
app.post('/api/admin/logout', (req, res) => {
    const { sessionId } = req.body;
    
    if (sessions[sessionId]) {
        delete sessions[sessionId];
        res.json({ success: true, message: 'Logged out successfully' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid session' });
    }
});

// Middleware to verify admin session
function verifyAdmin(req, res, next) {
    const sessionId = req.headers['x-session-id'];
    
    if (!sessionId || !sessions[sessionId]) {
        return res.status(401).json({ 
            success: false, 
            message: 'Unauthorized - Please login' 
        });
    }
    
    req.session = sessions[sessionId];
    next();
}

// Get all applications (admin only)
app.get('/api/admin/applications', verifyAdmin, (req, res) => {
    const pendingApplications = applications.filter(app => app.status === 'pending');
    res.json({ success: true, applications: pendingApplications });
});

// Get all members with full details (admin only)
app.get('/api/admin/members', verifyAdmin, (req, res) => {
    res.json({ success: true, members });
});

// Approve application (admin only)
app.post('/api/admin/approve/:id', verifyAdmin, (req, res) => {
    const appId = parseInt(req.params.id);
    const application = applications.find(app => app.id === appId);
    
    if (!application) {
        return res.status(404).json({ 
            success: false, 
            message: 'Application not found' 
        });
    }
    
    if (application.status !== 'pending') {
        return res.status(400).json({ 
            success: false, 
            message: 'Application already processed' 
        });
    }
    
    // Create new member
    const newMember = {
        id: Date.now(),
        name: application.name,
        email: application.email,
        phone: application.phone,
        level: application.experience.charAt(0).toUpperCase() + application.experience.slice(1),
        joinDate: new Date().toISOString()
    };
    
    members.push(newMember);
    application.status = 'approved';
    application.approvedAt = new Date().toISOString();
    
    res.json({ 
        success: true, 
        message: 'Application approved successfully',
        member: newMember
    });
});

// Reject application (admin only)
app.post('/api/admin/reject/:id', verifyAdmin, (req, res) => {
    const appId = parseInt(req.params.id);
    const application = applications.find(app => app.id === appId);
    
    if (!application) {
        return res.status(404).json({ 
            success: false, 
            message: 'Application not found' 
        });
    }
    
    if (application.status !== 'pending') {
        return res.status(400).json({ 
            success: false, 
            message: 'Application already processed' 
        });
    }
    
    application.status = 'rejected';
    application.rejectedAt = new Date().toISOString();
    
    res.json({ 
        success: true, 
        message: 'Application rejected successfully'
    });
});

// Remove member (admin only)
app.delete('/api/admin/member/:id', verifyAdmin, (req, res) => {
    const memberId = parseInt(req.params.id);
    const memberIndex = members.findIndex(m => m.id === memberId);
    
    if (memberIndex === -1) {
        return res.status(404).json({ 
            success: false, 
            message: 'Member not found' 
        });
    }
    
    const removedMember = members.splice(memberIndex, 1)[0];
    
    res.json({ 
        success: true, 
        message: 'Member removed successfully',
        member: removedMember
    });
});

// Get statistics (admin only)
app.get('/api/admin/stats', verifyAdmin, (req, res) => {
    const stats = {
        totalMembers: members.length,
        pendingApplications: applications.filter(app => app.status === 'pending').length,
        approvedApplications: applications.filter(app => app.status === 'approved').length,
        rejectedApplications: applications.filter(app => app.status === 'rejected').length,
        membersByLevel: {
            beginner: members.filter(m => m.level === 'Beginner').length,
            intermediate: members.filter(m => m.level === 'Intermediate').length,
            advanced: members.filter(m => m.level === 'Advanced').length
        }
    };
    
    res.json({ success: true, stats });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Route not found' 
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🧘 Sana Janmasthan Yoga Club Server running on port ${PORT}`);
    console.log(`📱 Access the website at: http://localhost:${PORT}`);
    console.log(`🔐 Admin credentials - Username: admin, Password: sana2025`);
});