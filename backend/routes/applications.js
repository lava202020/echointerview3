const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const dbUtils = require('../models/database');

/**
 * @route POST /api/applications
 * @desc 提交新的研究项目申请
 * @access Public
 */
router.post('/', async (req, res) => {
    try {
        const { projectId, userInfo, answers } = req.body;

        // 基础验证
        if (!projectId || !userInfo || !userInfo.name || !userInfo.email) {
            return res.status(400).json({ error: '请提供完整的申请信息（姓名、邮箱为必填项）' });
        }

        const id = uuidv4();
        const { name, email, phone } = userInfo;
        
        // 将答案数组转换为字符串存储
        const answersStr = JSON.stringify(answers || []);

        // 插入申请数据
        await dbUtils.run(
            `INSERT INTO applications (id, projectId, name, email, phone, answers, status) 
             VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
            [id, projectId, name, email, phone || '', answersStr]
        );

        // 获取刚创建的申请记录返回
        const newApplication = await dbUtils.get(
            `SELECT * FROM applications WHERE id = ?`,
            [id]
        );
        
        // 解析 answers 方便前端使用
        if (newApplication && newApplication.answers) {
            try {
                newApplication.answers = JSON.parse(newApplication.answers);
            } catch (e) {
                newApplication.answers = [];
            }
        }

        res.status(201).json(newApplication);

    } catch (err) {
        console.error('提交申请失败:', err);
        res.status(500).json({ error: '服务器内部错误，提交申请失败' });
    }
});

/**
 * @route PUT /api/applications/:id/status
 * @desc 更新申请状态 (待定/接受/拒绝)
 * @access Private (需研究员权限，此处简化逻辑)
 */
router.put('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // 状态值白名单验证
        const validStatuses = ['pending', 'accepted', 'rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: '无效的状态值' });
        }

        // 检查申请是否存在
        const existingApp = await dbUtils.get(`SELECT id FROM applications WHERE id = ?`, [id]);
        if (!existingApp) {
            return res.status(404).json({ error: '申请记录未找到' });
        }

        // 更新状态
        await dbUtils.run(
            `UPDATE applications SET status = ? WHERE id = ?`,
            [status, id]
        );

        // 返回更新后的记录
        const updatedApp = await dbUtils.get(
            `SELECT * FROM applications WHERE id = ?`,
            [id]
        );

        if (updatedApp && updatedApp.answers) {
            try {
                updatedApp.answers = JSON.parse(updatedApp.answers);
            } catch (e) {
                updatedApp.answers = [];
            }
        }

        res.json(updatedApp);

    } catch (err) {
        console.error('更新申请状态失败:', err);
        res.status(500).json({ error: '服务器内部错误，更新状态失败' });
    }
});

/**
 * @route GET /api/applications/:id
 * @desc 获取单个申请详情
 * @access Private
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const application = await dbUtils.get(
            `SELECT * FROM applications WHERE id = ?`,
            [id]
        );

        if (!application) {
            return res.status(404).json({ error: '申请记录未找到' });
        }

        if (application.answers) {
            try {
                application.answers = JSON.parse(application.answers);
            } catch (e) {
                application.answers = [];
            }
        }

        res.json(application);
    } catch (err) {
        console.error('获取申请详情失败:', err);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

module.exports = router;