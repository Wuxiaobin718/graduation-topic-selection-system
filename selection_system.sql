/*
MySQL Data Transfer
Source Host: localhost
Source Database: selection_system
Target Host: localhost
Target Database: selection_system
Date: 2025/12/15 15:46:56
*/

SET FOREIGN_KEY_CHECKS=0;
-- ----------------------------
-- Table structure for selections
-- ----------------------------
DROP TABLE IF EXISTS `selections`;
CREATE TABLE `selections` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '申请记录ID',
  `student_id` varchar(20) NOT NULL COMMENT '学生账号',
  `topic_id` int NOT NULL COMMENT '课题ID',
  `status` enum('pending','approved','rejected','withdrawn') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `note` varchar(255) DEFAULT NULL COMMENT '申请理由/审核意见',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_student_topic` (`student_id`,`topic_id`),
  KEY `idx_student` (`student_id`),
  KEY `idx_topic` (`topic_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_sel_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`username`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_sel_topic` FOREIGN KEY (`topic_id`) REFERENCES `topics` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='选题申请表';

-- ----------------------------
-- Table structure for system_config
-- ----------------------------
DROP TABLE IF EXISTS `system_config`;
CREATE TABLE `system_config` (
  `config_key` varchar(50) NOT NULL COMMENT '配置键',
  `config_value` varchar(255) NOT NULL COMMENT '配置值',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='系统配置';

-- ----------------------------
-- Table structure for topics
-- ----------------------------
DROP TABLE IF EXISTS `topics`;
CREATE TABLE `topics` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '课题ID',
  `title` varchar(120) NOT NULL COMMENT '课题标题',
  `description` text COMMENT '课题描述/要求',
  `teacher_id` varchar(20) NOT NULL COMMENT '出题教师账号',
  `status` enum('open','closed') NOT NULL DEFAULT 'open' COMMENT '是否可选',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_teacher` (`teacher_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_topics_teacher` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`username`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='课题表';

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `username` varchar(20) NOT NULL COMMENT '登录账号：学号/工号',
  `password` varchar(255) NOT NULL COMMENT '加密密码',
  `name` varchar(50) NOT NULL COMMENT '姓名',
  `role` enum('student','teacher','admin') NOT NULL DEFAULT 'student' COMMENT '角色',
  `major` varchar(50) DEFAULT NULL COMMENT '专业',
  `class` varchar(50) DEFAULT NULL COMMENT '班级',
  `department` varchar(100) DEFAULT NULL COMMENT '院系',
  `research` text COMMENT '研究方向',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';

-- ----------------------------
-- Records 
-- ----------------------------
INSERT INTO `selections` VALUES ('1', '2021001', '1', 'approved', '我对深度学习很感兴趣，已自学过相关课程，希望能够在这个课题中深入研究图像识别技术。', '2025-12-14 19:05:27', '2025-12-14 19:05:27');
INSERT INTO `selections` VALUES ('2', '2021004', '7', 'approved', '我熟悉Vue3框架，有过相关项目经验，希望通过这个课题提升企业级应用开发能力。', '2025-12-14 19:05:27', '2025-12-14 19:05:27');
INSERT INTO `selections` VALUES ('3', '2021007', '13', 'approved', '我对敏捷开发很感兴趣，希望通过实践加深理解。', '2025-12-14 19:05:27', '2025-12-14 19:05:27');
INSERT INTO `selections` VALUES ('4', '2021002', '2', 'pending', '我对自然语言处理很感兴趣，已经学习了相关的基础知识，希望能够参与这个项目。', '2025-12-14 19:05:27', null);
INSERT INTO `selections` VALUES ('5', '2021003', '4', 'pending', '我对大数据技术很感兴趣，希望通过这个课题学习Hadoop生态系统。', '2025-12-14 19:05:27', null);
INSERT INTO `selections` VALUES ('6', '2021005', '8', 'pending', '我想开发一个实用的小程序，为校园同学提供便利。', '2025-12-14 19:05:27', null);
INSERT INTO `selections` VALUES ('7', '2021006', '14', 'pending', '我对微服务架构很感兴趣，希望深入学习分布式系统的设计与实现。', '2025-12-14 19:05:27', null);
INSERT INTO `selections` VALUES ('8', '2021008', '3', 'rejected', '申请理由不够充分，建议补充相关背景知识后再申请。', '2025-12-14 19:05:27', '2025-12-14 19:05:27');
INSERT INTO `selections` VALUES ('9', '2021009', '10', 'rejected', '该课题对基础要求较高，建议先完成相关课程学习。', '2025-12-14 19:05:27', '2025-12-14 19:05:27');
INSERT INTO `selections` VALUES ('10', '2021010', '5', 'withdrawn', '我发现这个课题难度较大，决定选择其他方向。', '2025-12-14 19:05:28', null);
INSERT INTO `system_config` VALUES ('allow_withdraw', 'true', '2025-12-14 19:05:37');
INSERT INTO `system_config` VALUES ('announcement', '欢迎使用毕业设计选题系统！请同学们认真阅读课题要求，选择适合自己的课题。', '2025-12-14 19:05:37');
INSERT INTO `system_config` VALUES ('auto_approve', 'false', '2025-12-14 19:05:37');
INSERT INTO `system_config` VALUES ('email_notification', 'false', '2025-12-14 19:05:37');
INSERT INTO `system_config` VALUES ('max_applications', '3', '2025-12-14 19:05:37');
INSERT INTO `system_config` VALUES ('selection_end_time', '2024-03-31 23:59:59', '2025-12-14 19:05:37');
INSERT INTO `system_config` VALUES ('selection_start_time', '2024-01-01 00:00:00', '2025-12-14 19:05:37');
INSERT INTO `system_config` VALUES ('system_name', '毕业设计选题系统', '2025-12-14 19:05:37');
INSERT INTO `topics` VALUES ('1', '基于深度学习的图像识别系统', '研究并实现一个基于卷积神经网络的图像识别系统，要求掌握Python、TensorFlow或PyTorch框架，具备一定的数学基础。', 'T001', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('2', '自然语言处理在智能客服中的应用', '设计并开发一个基于NLP技术的智能客服系统，能够理解用户意图并给出合理回复。需要掌握BERT、GPT等预训练模型。', 'T001', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('3', '机器学习算法在金融风控中的应用研究', '研究机器学习算法在金融风险控制领域的应用，包括数据预处理、特征工程、模型训练与评估等。', 'T001', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('4', '基于Hadoop的大数据分析平台设计与实现', '设计并实现一个基于Hadoop生态系统的大数据分析平台，掌握HDFS、MapReduce、Hive等技术。', 'T002', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('5', '实时数据流处理系统的设计与开发', '使用Kafka、Flink等技术构建实时数据流处理系统，要求熟悉分布式系统架构。', 'T002', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('6', '数据可视化系统的设计与实现', '开发一个交互式数据可视化系统，支持多种图表类型和实时数据展示。需要掌握D3.js、ECharts等可视化工具。', 'T002', 'closed', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('7', '基于Vue3的企业级管理系统开发', '使用Vue3、Element Plus等技术栈开发一个完整的企业管理系统，包括用户管理、权限控制、数据统计等功能。', 'T003', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('8', '微信小程序开发：校园二手交易平台', '开发一个校园二手物品交易小程序，实现商品发布、搜索、在线交易等功能。', 'T003', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('9', '响应式Web设计与开发实践', '研究响应式Web设计原理，并实现一个适配多种设备的网站项目。', 'T003', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('10', 'Web应用安全漏洞检测与防护系统', '研究常见的Web安全漏洞（如XSS、SQL注入等），并开发相应的检测与防护工具。', 'T004', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('11', '基于区块链的数据安全存储系统', '设计并实现一个基于区块链技术的数据安全存储系统，确保数据的完整性和不可篡改性。', 'T004', 'open', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('12', '网络入侵检测系统的设计与实现', '开发一个网络入侵检测系统，能够实时监测网络流量并识别异常行为。', 'T004', 'closed', '2025-12-14 19:05:15', '2025-12-14 19:05:15');
INSERT INTO `topics` VALUES ('13', '敏捷开发方法在软件项目中的实践研究', '研究敏捷开发方法论，并在实际项目中应用Scrum或Kanban框架。', 'T005', 'open', '2025-12-14 19:05:16', '2025-12-14 19:05:16');
INSERT INTO `topics` VALUES ('14', '基于微服务架构的分布式系统设计', '设计并实现一个基于微服务架构的分布式系统，使用Spring Cloud等技术栈。', 'T005', 'open', '2025-12-14 19:05:16', '2025-12-14 19:05:16');
INSERT INTO `topics` VALUES ('15', '软件测试自动化框架的设计与实现', '开发一个自动化测试框架，支持单元测试、集成测试和UI测试。', 'T005', 'open', '2025-12-14 19:05:16', '2025-12-14 19:05:16');
INSERT INTO `users` VALUES ('1103', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '吴工', 'admin', null, null, null, null, '2025-12-14 19:21:18');
INSERT INTO `users` VALUES ('2021001', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '张三', 'student', '计算机科学与技术', '2021级1班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('2021002', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '李四', 'student', '计算机科学与技术', '2021级1班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('2021003', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '王五', 'student', '计算机科学与技术', '2021级2班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('2021004', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '赵六', 'student', '软件工程', '2021级1班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('2021005', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '孙七', 'student', '软件工程', '2021级1班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('2021006', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '周八', 'student', '软件工程', '2021级2班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('2021007', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '吴九', 'student', '计算机科学与技术', '2021级1班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('2021008', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '郑十', 'student', '计算机科学与技术', '2021级2班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('2021009', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '冯一', 'student', '软件工程', '2021级1班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('2021010', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '陈二', 'student', '软件工程', '2021级2班', null, null, '2025-12-14 19:05:04');
INSERT INTO `users` VALUES ('T001', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '张伟', 'teacher', null, null, '计算机学院', '人工智能与机器学习', '2025-12-14 19:05:03');
INSERT INTO `users` VALUES ('T002', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '李娜', 'teacher', null, null, '计算机学院', '大数据与云计算', '2025-12-14 19:05:03');
INSERT INTO `users` VALUES ('T003', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '王强', 'teacher', null, null, '软件学院', 'Web开发与前端技术', '2025-12-14 19:05:03');
INSERT INTO `users` VALUES ('T004', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '刘芳', 'teacher', null, null, '计算机学院', '计算机网络与安全', '2025-12-14 19:05:03');
INSERT INTO `users` VALUES ('T005', '$2b$10$TD0EQYQGZxgEmOkyg/lq0uRRUmJqOLJNRAGxDUyVrEZIhmQj19gU6', '陈明', 'teacher', null, null, '软件学院', '软件工程与项目管理', '2025-12-14 19:05:03');
