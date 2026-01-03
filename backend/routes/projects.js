const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const dbUtils = require('../models/database');

/**
 * @route GET /api/projects
 * @desc 获取所有公开的研究项目列表
 * @access Public
 */
router.get('/', async (req, res) => {
    try {
        // 仅获取状态为 active 的项目，按时间倒序排列
        const projects = await dbUtils.all(
            `SELECT * FROM projects WHERE status = 'active' ORDER BY created_at DESC`
        );

        // 解析 questions JSON 字符串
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
 * @route POST /api/projects
 * @desc 创建新的研究项目
 * @access Private (需研究员权限)
 */
router.post('/', async (req, res) => {
    try {
        const { 
            title, 
            description, 
            time, 
            location, 
            reward, 
            questions, 
            interviewType,
            researcherId // 暂时从请求体获取，实际应从 Auth Middleware 获取
        } = req.body;

        // 基础验证
        if (!title || !description || !reward || !interviewType) {
            return res.status(400).json({ error: '请填写完整的项目信息（标题、描述、报酬、访谈类型为必填）' });
        }

        const id = uuidv4();
        // 将问题数组转换为字符串存储
        const questionsStr = JSON.stringify(questions || []);
        
        // 默认使用一个通用的 researcherId 如果未提供 (为了演示方便，实际应强制要求)
        const rId = researcherId || 'default-researcher-id';

        await dbUtils.run(
            `INSERT INTO projects (id, researcherId, title, description, time, location, reward, questions, interviewType, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
            [id, rId, title, description, time || '', location || '', reward, questionsStr, interviewType]
        );

        // 返回新创建的项目
        const newProject = await dbUtils.get(
            `SELECT * FROM projects WHERE id = ?`,
            [id]
        );

        if (newProject && newProject.questions) {
            try {
                newProject.questions = JSON.parse(newProject.questions);
            } catch (e) {
                newProject.questions = [];
            }
        }

        res.status(201).json(newProject);

    } catch (err) {
        console.error('创建项目失败:', err);
        res.status(500).json({ error: '服务器内部错误，创建项目失败' });
    }
});

/**
 * @route GET /api/projects/researcher/:researcherId
 * @desc 获取特定研究员发布的所有项目 (包括非 active 状态)
 * @access Private
 */
router.get('/researcher/:researcherId', async (req, res) => {
    try {
        const { researcherId } = req.params;
        const projects = await dbUtils.all(
            `SELECT * FROM projects WHERE researcherId = ? ORDER BY created_at DESC`,
            [researcherId]
        );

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
        console.error('获取研究员项目列表失败:', err);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

/**
 * @route GET /api/projects/:id
 * @desc 获取单个项目详情
 * @access Public
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const project = await dbUtils.get(
            `SELECT * FROM projects WHERE id = ?`,
            [id]
        );

        if (!project) {
            return res.status(404).json({ error: '项目未找到' });
        }

        if (project.questions) {
            try {
                project.questions = JSON.parse(project.questions);
            } catch (e) {
                project.questions = [];
            }
        }

        res.json(project);
    } catch (err) {
        console.error('获取项目详情失败:', err);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

/**
 * @route DELETE /api/projects/:id
 * @desc 删除项目（标记为 inactive 或物理删除，此处演示物理删除）
 * @access Private
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // 检查项目是否存在
        const existingProject = await dbUtils.get(`SELECT id FROM projects WHERE id = ?`, [id]);
        if (!existingProject) {
            return res.status(404).json({ error: '项目未找到' });
        }

        // 删除项目 (关联的申请记录保留或级联删除视业务而定，此处简单删除项目本身)
        // 注意：SQLite 外键约束如果开启，需先处理 applications
        await dbUtils.run(`DELETE FROM projects WHERE id = ?`, [id]);

        res.json({ message: '项目已删除' });
    } catch (err) {
        console.error('删除项目失败:', err);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

module.exports = router;