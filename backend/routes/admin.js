const express = require('express');
const router = express.Router();
const dbUtils = require('../models/database');

/**
 * @route GET /api/admin/projects
 * @desc 获取所有待审核的招募项目
 * @access Admin
 */
router.get('/projects', async (req, res) => {
    try {
        const { status } = req.query;
        
        let sql = `SELECT p.*, u.name as researcher_name, u.email as researcher_email 
                   FROM projects p 
                   LEFT JOIN users u ON p.researcherId = u.id`;
        
        const params = [];
        
        if (status && ['pending', 'approved', 'rejected'].includes(status)) {
            sql += ` WHERE p.audit_status = ?`;
            params.push(status);
        }
        
        sql += ` ORDER BY p.created_at DESC`;
        
        const projects = await dbUtils.all(sql, params);
        
        const formattedProjects = projects.map(project => {
            if (project.questions) {
                try {
                    project.questions = JSON.parse(project.questions);
                } catch (e) {
                    project.questions = [];
                }
            }
            return project;
        });

        res.json(formattedProjects);
    } catch (err) {
        console.error('获取项目列表失败:', err);
        res.status(500).json({ error: '服务器内部错误，无法获取项目列表' });
    }
});

/**
 * @route PUT /api/admin/projects/:id/status
 * @desc 更新项目审核状态
 * @access Admin
 */
router.put('/projects/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, reason } = req.body;

        if (!['pending', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: '无效的审核状态' });
        }

        const existingProject = await dbUtils.get(`SELECT id FROM projects WHERE id = ?`, [id]);
        if (!existingProject) {
            return res.status(404).json({ error: '项目未找到' });
        }

        const updateFields = ['audit_status = ?', 'audit_time = datetime("now", "localtime")'];
        const params = [status];

        if (reason) {
            updateFields.push('audit_reason = ?');
            params.push(reason);
        }

        if (status === 'approved') {
            updateFields.push('status = ?');
            params.push('active');
        }

        params.push(id);

        await dbUtils.run(
            `UPDATE projects SET ${updateFields.join(', ')} WHERE id = ?`,
            params
        );

        const updatedProject = await dbUtils.get(
            `SELECT * FROM projects WHERE id = ?`,
            [id]
        );

        if (updatedProject && updatedProject.questions) {
            try {
                updatedProject.questions = JSON.parse(updatedProject.questions);
            } catch (e) {
                updatedProject.questions = [];
            }
        }

        res.json(updatedProject);

    } catch (err) {
        console.error('更新项目审核状态失败:', err);
        res.status(500).json({ error: '服务器内部错误，更新状态失败' });
    }
});

/**
 * @route GET /api/admin/participants
 * @desc 获取受访者数据库
 * @access Admin
 */
router.get('/participants', async (req, res) => {
    try {
        const { search, occupation, education } = req.query;
        
        let sql = `SELECT id, username, name, email, phone, gender, age, occupation, 
                   education, location, interests, created_at 
                   FROM users WHERE role = 'participant'`;
        
        const conditions = [];
        const params = [];

        if (search) {
            conditions.push(`(name LIKE ? OR email LIKE ? OR phone LIKE ?)`);
            const searchPattern = `%${search}%`;
            params.push(searchPattern, searchPattern, searchPattern);
        }

        if (occupation) {
            conditions.push(`occupation = ?`);
            params.push(occupation);
        }

        if (education) {
            conditions.push(`education = ?`);
            params.push(education);
        }

        if (conditions.length > 0) {
            sql += ` AND ${conditions.join(' AND ')}`;
        }

        sql += ` ORDER BY created_at DESC`;

        const participants = await dbUtils.all(sql, params);

        const participantsWithStats = await Promise.all(participants.map(async (participant) => {
            const applicationCount = await dbUtils.get(
                `SELECT COUNT(*) as count FROM applications 
                 WHERE name = ? OR email = ?`,
                [participant.name, participant.email]
            );

            return {
                ...participant,
                applicationCount: applicationCount?.count || 0
            };
        }));

        res.json(participantsWithStats);
    } catch (err) {
        console.error('获取受访者列表失败:', err);
        res.status(500).json({ error: '服务器内部错误，无法获取受访者列表' });
    }
});

/**
 * @route GET /api/admin/statistics
 * @desc 获取管理员统计数据
 * @access Admin
 */
router.get('/statistics', async (req, res) => {
    try {
        const totalProjects = await dbUtils.get(
            `SELECT COUNT(*) as count FROM projects`
        );
        
        const pendingProjects = await dbUtils.get(
            `SELECT COUNT(*) as count FROM projects WHERE audit_status = 'pending'`
        );
        
        const activeProjects = await dbUtils.get(
            `SELECT COUNT(*) as count FROM projects WHERE status = 'active'`
        );
        
        const totalParticipants = await dbUtils.get(
            `SELECT COUNT(*) as count FROM users WHERE role = 'participant'`
        );
        
        const totalApplications = await dbUtils.get(
            `SELECT COUNT(*) as count FROM applications`
        );
        
        const pendingApplications = await dbUtils.get(
            `SELECT COUNT(*) as count FROM applications WHERE status = 'pending'`
        );

        res.json({
            projects: {
                total: totalProjects?.count || 0,
                pending: pendingProjects?.count || 0,
                active: activeProjects?.count || 0
            },
            participants: {
                total: totalParticipants?.count || 0
            },
            applications: {
                total: totalApplications?.count || 0,
                pending: pendingApplications?.count || 0
            }
        });
    } catch (err) {
        console.error('获取统计数据失败:', err);
        res.status(500).json({ error: '服务器内部错误，无法获取统计数据' });
    }
});

/**
 * @route GET /api/admin/participants/:id
 * @desc 获取受访者详细信息
 * @access Admin
 */
router.get('/participants/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const participant = await dbUtils.get(
            `SELECT id, username, name, email, phone, gender, age, occupation, 
             education, location, interests, created_at 
             FROM users WHERE id = ? AND role = 'participant'`,
            [id]
        );

        if (!participant) {
            return res.status(404).json({ error: '受访者未找到' });
        }

        const applications = await dbUtils.all(
            `SELECT a.*, p.title as project_title 
             FROM applications a 
             LEFT JOIN projects p ON a.projectId = p.id 
             WHERE a.name = ? OR a.email = ?
             ORDER BY a.created_at DESC`,
            [participant.name, participant.email]
        );

        applications.forEach(app => {
            if (app.answers) {
                try {
                    app.answers = JSON.parse(app.answers);
                } catch (e) {
                    app.answers = [];
                }
            }
        });

        res.json({
            ...participant,
            applications
        });
    } catch (err) {
        console.error('获取受访者详情失败:', err);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

module.exports = router;