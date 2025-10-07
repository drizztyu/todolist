// 初始化数据
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// 页面加载时渲染待办事项
window.addEventListener('DOMContentLoaded', () => {
    renderTodos();
    updateCount();
    displayCurrentDate();

    // 设置今天为默认开始日期
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').value = today;
});

// 添加待办事项
function addTodo() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();
    const startDate = document.getElementById('startDate').value;
    const dueDate = document.getElementById('dueDate').value;

    if (text === '') {
        alert('请输入任务内容！');
        input.focus();
        return;
    }

    if (!startDate) {
        alert('请选择开始日期！');
        return;
    }

    if (!dueDate) {
        alert('请选择完成日期！');
        return;
    }

    // 验证日期逻辑
    if (new Date(dueDate) < new Date(startDate)) {
        alert('完成日期不能早于开始日期！');
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString(),
        startDate: startDate,
        dueDate: dueDate
    };

    todos.unshift(todo);
    saveTodos();
    renderTodos();
    updateCount();

    // 清空输入
    input.value = '';
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').value = today;
    document.getElementById('dueDate').value = '';
    input.focus();
}

// 按Enter键添加
document.getElementById('todoInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

// 渲染待办事项列表
function renderTodos() {
    const todoList = document.getElementById('todoList');
    todoList.innerHTML = '';

    const filteredTodos = getFilteredTodos();

    filteredTodos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.style.animationDelay = `${index * 0.05}s`;

        // 格式化日期显示
        const startDateFormatted = formatDate(todo.startDate);
        const dueDateFormatted = formatDate(todo.dueDate);

        // 检查是否过期
        const today = new Date().toISOString().split('T')[0];
        const isOverdue = !todo.completed && todo.dueDate < today;
        const overdueClass = isOverdue ? 'overdue' : '';

        li.innerHTML = `
            <input type="checkbox"
                   class="todo-checkbox"
                   ${todo.completed ? 'checked' : ''}
                   onchange="toggleTodo(${todo.id})">
            <div class="todo-content">
                <span class="todo-text ${overdueClass}">${escapeHtml(todo.text)}</span>
                <div class="todo-dates">
                    <span class="date-badge start">📅 ${startDateFormatted}</span>
                    <span class="date-badge due ${overdueClass}">⏰ ${dueDateFormatted}</span>
                    ${isOverdue ? '<span class="overdue-badge">已过期</span>' : ''}
                </div>
            </div>
            <button class="delete-btn" onclick="deleteTodo(${todo.id})">删除</button>
        `;

        todoList.appendChild(li);
    });
}

// 格式化日期
function formatDate(dateStr) {
    if (!dateStr) return '未设置';
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
}

// 显示当前日期
function displayCurrentDate() {
    const currentDateEl = document.getElementById('currentDate');
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const weekday = weekdays[today.getDay()];

    currentDateEl.textContent = `今天是 ${year}年${month}月${day}日 ${weekday}`;
}

// 获取过滤后的待办事项
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// 切换完成状态
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        updateCount();
    }
}

// 删除待办事项
function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
    updateCount();
}

// 过滤待办事项
function filterTodos(filter) {
    currentFilter = filter;

    // 更新按钮状态
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    renderTodos();
}

// 清除已完成的待办事项
function clearCompleted() {
    const completedCount = todos.filter(t => t.completed).length;

    if (completedCount === 0) {
        return;
    }

    if (confirm(`确定要删除 ${completedCount} 个已完成的任务吗？`)) {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
        updateCount();
    }
}

// 更新统计
function updateCount() {
    const activeCount = todos.filter(t => !t.completed).length;
    const completedCount = todos.filter(t => t.completed).length;

    let text = '';
    if (activeCount > 0) {
        text = `${activeCount} 个待完成`;
    }
    if (completedCount > 0) {
        text += (text ? ' / ' : '') + `${completedCount} 个已完成`;
    }
    if (activeCount === 0 && completedCount === 0) {
        text = '暂无任务';
    }

    document.getElementById('todoCount').textContent = text;
}

// 保存到本地存储
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 转义HTML防止XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 添加抖动动画
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);
