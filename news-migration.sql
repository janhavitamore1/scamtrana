-- Run this once in phpMyAdmin, on database scamtrana1

CREATE TABLE IF NOT EXISTS news_articles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  link VARCHAR(1000) NOT NULL,
  source VARCHAR(150),
  summary TEXT,
  published_at DATETIME,
  fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_link (link(255))
);
