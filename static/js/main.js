// AI Career Advisor - JavaScript functionality

document.addEventListener('DOMContentLoaded', function() {
    // Initialize tooltips
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    var tooltipList = tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Skills form enhancement
    const skillsForm = document.querySelector('.skills-form');
    const skillsInput = document.querySelector('input[name="skills"]');
    const submitButton = skillsForm ? skillsForm.querySelector('button[type="submit"]') : null;

    if (skillsForm && skillsInput && submitButton) {
        // Add loading state on form submission
        skillsForm.addEventListener('submit', function(e) {
            submitButton.disabled = true;
            submitButton.innerHTML = '<span class="loading me-2"></span>Analyzing...';
            
            // Re-enable button after 10 seconds as fallback
            setTimeout(() => {
                submitButton.disabled = false;
                submitButton.innerHTML = '<i class="fas fa-search me-2"></i>Analyze Skills';
            }, 10000);
        });

        // Auto-focus on skills input
        skillsInput.focus();

        // Character counter for skills input
        skillsInput.addEventListener('input', function() {
            const maxLength = 200;
            const currentLength = this.value.length;
            
            // Create or update character counter
            let counter = document.getElementById('char-counter');
            if (!counter) {
                counter = document.createElement('small');
                counter.id = 'char-counter';
                counter.className = 'text-muted';
                skillsInput.parentNode.parentNode.appendChild(counter);
            }
            
            counter.textContent = `${currentLength}/${maxLength} characters`;
            
            if (currentLength > maxLength * 0.8) {
                counter.className = 'text-warning';
            } else {
                counter.className = 'text-muted';
            }
            
            if (currentLength > maxLength) {
                counter.className = 'text-danger';
                this.value = this.value.substring(0, maxLength);
            }
        });

        // Skills input validation
        skillsInput.addEventListener('blur', function() {
            const skills = this.value.trim();
            if (skills) {
                const skillsList = skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
                if (skillsList.length === 0) {
                    this.setCustomValidity('Please enter at least one valid skill');
                } else if (skillsList.length > 20) {
                    this.setCustomValidity('Please enter no more than 20 skills');
                } else {
                    this.setCustomValidity('');
                }
            }
        });
    }

    // Skill tag interaction
    const skillTags = document.querySelectorAll('.skill-tag');
    skillTags.forEach(tag => {
        tag.addEventListener('click', function() {
            // Add visual feedback
            this.classList.add('btn-primary');
            this.classList.remove('btn-outline-secondary');
            
            setTimeout(() => {
                this.classList.remove('btn-primary');
                this.classList.add('btn-outline-secondary');
            }, 200);
        });
    });

    // Smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Progress bar animation on results page
    const progressBars = document.querySelectorAll('.progress-bar');
    progressBars.forEach(bar => {
        const targetWidth = bar.style.width;
        bar.style.width = '0%';
        
        setTimeout(() => {
            bar.style.width = targetWidth;
        }, 500);
    });

    // Animate skill badges on results page
    const skillBadges = document.querySelectorAll('.skill-badge');
    skillBadges.forEach((badge, index) => {
        badge.style.opacity = '0';
        badge.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
            badge.style.transition = 'all 0.3s ease';
            badge.style.opacity = '1';
            badge.style.transform = 'translateY(0)';
        }, index * 100);
    });

    // Assistant modal enhancements
    const assistantModal = document.getElementById('assistantModal');
    if (assistantModal) {
        assistantModal.addEventListener('show.bs.modal', function() {
            // Add entrance animation
            const modalDialog = this.querySelector('.modal-dialog');
            modalDialog.style.transform = 'scale(0.7)';
            modalDialog.style.transition = 'transform 0.3s ease';
            
            setTimeout(() => {
                modalDialog.style.transform = 'scale(1)';
            }, 50);
        });
    }

    // Floating button pulse effect
    const floatingBtn = document.querySelector('.btn-floating');
    if (floatingBtn) {
        setInterval(() => {
            floatingBtn.style.animation = 'pulse 1s ease-in-out';
            setTimeout(() => {
                floatingBtn.style.animation = '';
            }, 1000);
        }, 5000);
    }

    // Chatbot functionality
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendButton');
    const chatMessages = document.getElementById('chatMessages');
    
    if (chatInput && sendButton && chatMessages) {
        // Send message function
        function sendMessage() {
            const message = chatInput.value.trim();
            if (!message) return;
            
            // Add user message to chat
            addMessage(message, 'user');
            
            // Clear input and disable send button
            chatInput.value = '';
            sendButton.disabled = true;
            sendButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            
            // Send to backend
            fetch('/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: message })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    addMessage(data.response, 'bot');
                } else {
                    addMessage(data.error || 'Sorry, something went wrong. Please try again.', 'bot', true);
                }
            })
            .catch(error => {
                console.error('Chat error:', error);
                addMessage('Sorry, I encountered an error. Please try again.', 'bot', true);
            })
            .finally(() => {
                // Re-enable send button
                sendButton.disabled = false;
                sendButton.innerHTML = '<i class="fas fa-paper-plane"></i>';
                chatInput.focus();
            });
        }
        
        // Add message to chat display
        function addMessage(text, sender, isError = false) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `chat-message ${sender}-message mb-3`;
            
            if (sender === 'user') {
                messageDiv.innerHTML = `
                    <div class="d-flex align-items-start justify-content-end">
                        <div class="flex-grow-1 text-end">
                            <div class="bg-primary text-white p-3 rounded shadow-sm d-inline-block" style="max-width: 80%;">
                                <p class="mb-0">${text}</p>
                            </div>
                        </div>
                        <div class="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center ms-2" style="width: 30px; height: 30px; font-size: 12px;">
                            <i class="fas fa-user"></i>
                        </div>
                    </div>
                `;
            } else {
                const bgColor = isError ? 'bg-danger' : 'bg-white';
                const textColor = isError ? 'text-white' : '';
                messageDiv.innerHTML = `
                    <div class="d-flex align-items-start">
                        <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2" style="width: 30px; height: 30px; font-size: 12px;">
                            <i class="fas fa-robot"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="${bgColor} ${textColor} p-3 rounded shadow-sm" style="max-width: 80%;">
                                <p class="mb-0">${text}</p>
                            </div>
                        </div>
                    </div>
                `;
            }
            
            chatMessages.appendChild(messageDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
        
        // Event listeners
        sendButton.addEventListener('click', sendMessage);
        
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
        
        // Focus chat input when modal opens
        const assistantModal = document.getElementById('assistantModal');
        if (assistantModal) {
            assistantModal.addEventListener('shown.bs.modal', function() {
                setTimeout(() => chatInput.focus(), 100);
            });
        }
    }
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + K to focus on skills input
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            if (skillsInput) {
                skillsInput.focus();
                skillsInput.select();
            }
        }
        
        // Escape key to close modals
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal.show');
            if (openModal) {
                const modalInstance = bootstrap.Modal.getInstance(openModal);
                if (modalInstance) {
                    modalInstance.hide();
                }
            }
        }
    });

    // Copy results functionality
    function copyResults() {
        const resultsText = document.querySelector('.career-card');
        if (resultsText) {
            const tempTextArea = document.createElement('textarea');
            tempTextArea.value = resultsText.textContent;
            document.body.appendChild(tempTextArea);
            tempTextArea.select();
            document.execCommand('copy');
            document.body.removeChild(tempTextArea);
            
            // Show success message
            showToast('Results copied to clipboard!', 'success');
        }
    }

    // Toast notification function
    function showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container') || createToastContainer();
        
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${type} border-0`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        
        toastContainer.appendChild(toast);
        
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        
        // Remove toast after it's hidden
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }

    function createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        container.style.zIndex = '1055';
        document.body.appendChild(container);
        return container;
    }

    // Add pulse animation keyframes if not already present
    if (!document.querySelector('#pulse-animation')) {
        const style = document.createElement('style');
        style.id = 'pulse-animation';
        style.textContent = `
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
        `;
        document.head.appendChild(style);
    }

    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for scroll animations
    const animatedElements = document.querySelectorAll('.feature-card, .card');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });
});

// Global function to fill skills (used by skill tag buttons)
function fillSkills(skills) {
    const skillsInput = document.querySelector('input[name="skills"]');
    if (skillsInput) {
        skillsInput.value = skills;
        skillsInput.focus();
        
        // Trigger input event for character counter
        skillsInput.dispatchEvent(new Event('input'));
    }
}

// Print functionality
function printResults() {
    window.print();
}

// Share functionality
function shareResults() {
    if (navigator.share) {
        const title = document.querySelector('.career-card h2')?.textContent || 'My Career Recommendation';
        navigator.share({
            title: 'AI Career Advisor - ' + title,
            text: 'Check out my career recommendation from AI Career Advisor!',
            url: window.location.href
        });
    } else {
        // Fallback: copy URL to clipboard
        navigator.clipboard.writeText(window.location.href).then(() => {
            showToast('Link copied to clipboard!', 'success');
        });
    }
}
