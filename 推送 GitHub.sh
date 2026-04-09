#!/bin/bash

# House Fetcher 推送到 GitHub 脚本
# 使用方法：bash 推送 GitHub.sh

cd /home/sean/.openclaw/workspace/skills/house-fetcher

echo "🚀 推送到 GitHub: https://github.com/seannet888/house-fetcher"
echo ""

# 方法 1: 使用 Personal Access Token
echo "请选择认证方式:"
echo "1. Personal Access Token (推荐)"
echo "2. SSH Key"
echo "3. 手动推送"
read -p "选择 (1/2/3): " choice

case $choice in
  1)
    read -p "输入你的 GitHub Personal Access Token: " -s token
    echo ""
    echo "使用 Token 推送..."
    git remote set-url origin https://seannet888:$token@github.com/seannet888/house-fetcher.git
    git push -u origin main
    ;;
  2)
    echo "使用 SSH 推送..."
    git remote set-url origin git@github.com:seannet888/house-fetcher.git
    git push -u origin main
    ;;
  3)
    echo ""
    echo "手动推送命令:"
    echo "cd /home/sean/.openclaw/workspace/skills/house-fetcher"
    echo "git remote set-url origin https://github.com/seannet888/house-fetcher.git"
    echo "git push -u origin main"
    echo ""
    echo "或者在 GitHub 页面上传文件"
    ;;
  *)
    echo "无效选择"
    exit 1
    ;;
esac

echo ""
echo "✅ 推送完成！"
echo "访问：https://github.com/seannet888/house-fetcher"
