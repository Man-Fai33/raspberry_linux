const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const User = require('../models/user');
const { verifyToken } = require('../protect');
const fs = require('fs').promises; // for async file operations
// Multer 配置
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/images'); // 设置文件存储目录

    },
    filename: function (req, file, cb) {

        const fileName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, fileName); // 设置文件名
    }
});

const imgUpload = multer({
    limits: { fileSize: 10000000 },
    fileFilter(req, file, cb) {
        if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
            cb(new Error('Please upload an image'));
        } else {
            cb(null, true);
        }
    },
    storage: storage
});

const singleImgUpload = imgUpload.single('Image'); // 设置单文件上传

// 文件上传处理中间件
const imgUploadHandler = (req, res, next) => {
    singleImgUpload(req, res, function (err) {
        if (err instanceof multer.MulterError) {
            // Multer 发生错误
            return res.status(400).json({ status: 'failed' });
        } else if (err) {
            // 其他未知错误
            return next(err);
        }
        // 文件上传成功
        next();
    });
};

// 处理文件上传的路由
router.post('/', verifyToken, imgUploadHandler, asyncHandler(async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ status: 'failed' });
    try {
        const url = req.protocol + '://' + req.get('host') + '/images/' + file.filename;
        const old = await User.findOneAndUpdate({ email: req.decoded.email }, { $set: { iconUrl: url } });
        if (!old) {
            await fs.unlink(file.path).catch(() => {});
            return res.status(404).json({ status: 'failed' });
        }
        // Old files may still be referenced; clean them up separately after checking ownership.
        return res.json({ path: url });
    } catch {
        await fs.unlink(file.path).catch(() => {});
        return res.status(500).json({ status: 'failed' });
    }
}));
module.exports = router;
