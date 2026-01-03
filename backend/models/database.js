const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');

// 数据库文件路径
const DB_FILE = path.resolve(__dirname, '../../echo_research.db');

let dbInstance = null;
let isMemoryMode = false;

/**
 * 获取或创建数据库连接单例
 * @returns {sqlite3.Database}
 */
const getDb = () => {
    if (dbInstance) return dbInstance;

    try {
        // 尝试连接文件数据库
        dbInstance = new sqlite3.Database(DB_FILE, (err) => {
            if (err) {
                console.error('SQLite连接失败，切换至内存模式兜底:', err.message);
                switchToMemoryMode();
            } else {
                console.log(`成功连接至SQLite数据库: ${DB_FILE}`);
                initTables();
            }
        });
    } catch (error) {
        console.error('初始化数据库异常:', error);
        switchToMemoryMode();
    }

    return dbInstance;
};

/**
 * 切换到内存模式（兜底方案）
 */
const switchToMemoryMode = () => {
    isMemoryMode = true;
    dbInstance = new sqlite3.Database(':memory:', (err) => {
        if (err) {
            console.error('内存数据库启动失败:', err.message);
        } else {
            console.log('已启动内存数据库模式');
            initTables();
        }
    });
};

/**
 * 初始化数据库表结构
 */
const initTables = () => {
    if (!dbInstance) return;

    dbInstance.serialize(() => {
        // 1. 用户表 (researcher, participant, admin)
        dbInstance.run(`
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT NOT NULL,
                name TEXT,
                email TEXT,
                phone TEXT,
                gender TEXT,
                age INTEGER,
                occupation TEXT,
                education TEXT,
                location TEXT,
                interests TEXT,
                created_at TEXT DEFAULT (datetime('now', 'localtime'))
            )
        `, (err) => {
            if (err) {
                console.error('创建users表失败:', err.message);
            } else {
                // 初始化默认管理员账号（仅在表刚创建时执行）
                dbInstance.get(`SELECT id FROM users WHERE role = 'admin' LIMIT 1`, (err, row) => {
                    if (err) {
                        console.error('查询管理员账号失败:', err.message);
                        return;
                    }
                    if (!row) {
                        // 不存在管理员账号，创建默认管理员
                        const adminId = `admin-${Date.now()}`;
                        const hashedPassword = bcrypt.hashSync('admin123', 10);
                        dbInstance.run(
                            `INSERT INTO users (id, username, password, role, name, email) VALUES (?, ?, ?, ?, ?, ?)`,
                            [adminId, 'admin', hashedPassword, 'admin', '系统管理员', 'admin@echo.com'],
                            (insertErr) => {
                                if (insertErr) {
                                    console.error('创建默认管理员失败:', insertErr.message);
                                } else {
                                    console.log('默认管理员账号创建成功 (用户名: admin, 密码: admin123)');
                                }
                            }
                        );
                    }
                });
            }
        });

        // 2. 研究项目表（扩展审核状态字段）
        dbInstance.run(`
            CREATE TABLE IF NOT EXISTS projects (
                id TEXT PRIMARY KEY,
                researcherId TEXT NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                time TEXT,
                location TEXT,
                reward TEXT,
                questions TEXT, 
                interviewType TEXT,
                status TEXT DEFAULT 'pending',
                audit_status TEXT DEFAULT 'pending',
                audit_reason TEXT,
                audit_time TEXT,
                created_at TEXT DEFAULT (datetime('now', 'localtime')),
                FOREIGN KEY(researcherId) REFERENCES users(id)
            )
        `, (err) => {
            if (err) {
                console.error('创建projects表失败:', err.message);
            } else {
                // 检查并添加审核相关字段（向后兼容已存在的表）
                dbInstance.all(`PRAGMA table_info(projects)`, (err, columns) => {
                    if (err) {
                        console.error('查询projects表结构失败:', err.message);
                        return;
                    }
                    const columnNames = columns.map(col => col.name);
                    
                    if (!columnNames.includes('audit_status')) {
                        dbInstance.run(`ALTER TABLE projects ADD COLUMN audit_status TEXT DEFAULT 'pending'`, (alterErr) => {
                            if (alterErr) console.error('添加audit_status字段失败:', alterErr.message);
                        });
                    }
                    if (!columnNames.includes('audit_reason')) {
                        dbInstance.run(`ALTER TABLE projects ADD COLUMN audit_reason TEXT`, (alterErr) => {
                            if (alterErr) console.error('添加audit_reason字段失败:', alterErr.message);
                        });
                    }
                    if (!columnNames.includes('audit_time')) {
                        dbInstance.run(`ALTER TABLE projects ADD COLUMN audit_time TEXT`, (alterErr) => {
                            if (alterErr) console.error('添加audit_time字段失败:', alterErr.message);
                        });
                    }
                });
            }
        });

        // 3. 申请表
        dbInstance.run(`
            CREATE TABLE IF NOT EXISTS applications (
                id TEXT PRIMARY KEY,
                projectId TEXT NOT NULL,
                userId TEXT, 
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT,
                answers TEXT, 
                status TEXT DEFAULT 'pending', 
                created_at TEXT DEFAULT (datetime('now', 'localtime')),
                FOREIGN KEY(projectId) REFERENCES projects(id)
            )
        `, (err) => {
            if (err) console.error('创建applications表失败:', err.message);
        });

        // 4. 管理员操作日志表（新增）
        dbInstance.run(`
            CREATE TABLE IF NOT EXISTS admin_logs (
                id TEXT PRIMARY KEY,
                admin_id TEXT NOT NULL,
                action TEXT NOT NULL,
                target_type TEXT,
                target_id TEXT,
                details TEXT,
                created_at TEXT DEFAULT (datetime('now', 'localtime')),
                FOREIGN KEY(admin_id) REFERENCES users(id)
            )
        `, (err) => {
            if (err) console.error('创建admin_logs表失败:', err.message);
        });
    });
};

/**
 * 封装 Promise 风格的查询方法
 */
const dbUtils = {
    get: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            getDb().get(sql, params, (err, row) => {
                if (err) {
                    console.error('DB Get Error:', err.message);
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    },
    all: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            getDb().all(sql, params, (err, rows) => {
                if (err) {
                    console.error('DB All Error:', err.message);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    },
    run: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            getDb().run(sql, params, function (err) {
                if (err) {
                    console.error('DB Run Error:', err.message);
                    reject(err);
                } else {
                    resolve({ id: this.lastID, changes: this.changes });
                }
            });
        });
    },
    init: () => {
        getDb();
    }
};

module.exports = dbUtils;