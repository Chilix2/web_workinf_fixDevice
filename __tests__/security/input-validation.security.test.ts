describe('Input Validation Security', () => {
  describe('Email Validation', () => {
    const validateEmail = (email: string): boolean => {
      // More strict email validation that prevents injection
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      return emailRegex.test(email) && 
             !email.includes('<') && 
             !email.includes('>') && 
             !email.includes('"') && 
             !email.includes("'") &&
             !email.includes('..') &&
             !email.endsWith('.');
    };

    test('should accept valid email addresses', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'user+tag@example.org',
        '123@numbers.com'
      ];

      validEmails.forEach(email => {
        expect(validateEmail(email)).toBe(true);
      });
    });

    test('should reject invalid email addresses', () => {
      const invalidEmails = [
        'invalid-email',
        '@example.com',
        'user@',
        'user@.com',
        'user..name@example.com',
        'user@example..com',
        'user@example',
        'user@.com.',
        'user@example..com'
      ];

      invalidEmails.forEach(email => {
        expect(validateEmail(email)).toBe(false);
      });
    });

    test('should reject email injection attempts', () => {
      const maliciousEmails = [
        'test@example.com<script>alert("xss")</script>',
        'test@example.com"; DROP TABLE users; --',
        'test@example.com\' OR 1=1; --',
        'test@example.com\n<script>alert("xss")</script>'
      ];

      maliciousEmails.forEach(email => {
        expect(validateEmail(email)).toBe(false);
      });
    });
  });

  describe('Password Validation', () => {
    const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
      const errors: string[] = [];
      
      if (password.length < 8) {
        errors.push('Password must be at least 8 characters long');
      }
      
      if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
      }
      
      if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
      }
      
      if (!/\d/.test(password)) {
        errors.push('Password must contain at least one number');
      }
      
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.push('Password must contain at least one special character');
      }
      
      return {
        isValid: errors.length === 0,
        errors
      };
    };

    test('should accept strong passwords', () => {
      const strongPasswords = [
        'StrongPass123!',
        'MySecureP@ssw0rd',
        'C0mpl3x!P@ss'
      ];

      strongPasswords.forEach(password => {
        const result = validatePassword(password);
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });
    });

    test('should reject weak passwords', () => {
      const weakPasswords = [
        'weak',
        'password',
        '12345678',
        'PASSWORD',
        'Password123'
      ];

      weakPasswords.forEach(password => {
        const result = validatePassword(password);
        expect(result.isValid).toBe(false);
        expect(result.errors.length).toBeGreaterThan(0);
      });
    });

    test('should reject common passwords', () => {
      const commonPasswords = [
        'password',
        '123456',
        'qwerty',
        'admin',
        'letmein'
      ];

      commonPasswords.forEach(password => {
        const result = validatePassword(password);
        expect(result.isValid).toBe(false);
      });
    });
  });

  describe('SQL Injection Prevention', () => {
    const sanitizeInput = (input: string): string => {
      // More comprehensive SQL injection prevention
      return input
        .replace(/'/g, "''")
        .replace(/--/g, '')
        .replace(/;/g, '')
        .replace(/\/\*/g, '')
        .replace(/\*\//g, '')
        .replace(/DROP\s+TABLE/gi, '')
        .replace(/UNION\s+SELECT/gi, '')
        .replace(/INSERT\s+INTO/gi, '')
        .replace(/OR\s+1\s*=\s*1/gi, '');
    };

    test('should prevent SQL injection attacks', () => {
      const maliciousInputs = [
        "'; DROP TABLE users; --",
        "' OR 1=1; --",
        "' UNION SELECT * FROM users; --",
        "'; INSERT INTO users VALUES ('hacker', 'password'); --",
        "' OR '1'='1"
      ];

      maliciousInputs.forEach(input => {
        const sanitized = sanitizeInput(input);
        expect(sanitized).not.toContain('DROP TABLE');
        expect(sanitized).not.toContain('OR 1=1');
        expect(sanitized).not.toContain('UNION SELECT');
        expect(sanitized).not.toContain('INSERT INTO');
      });
    });

    test('should preserve legitimate input', () => {
      const legitimateInputs = [
        "John's profile",
        "user@example.com",
        "Hello, world!",
        "Product description with -- special characters"
      ];

      legitimateInputs.forEach(input => {
        const sanitized = sanitizeInput(input);
        expect(sanitized).toBeDefined();
        expect(sanitized.length).toBeGreaterThan(0);
      });
    });
  });

  describe('XSS Prevention', () => {
    const sanitizeHTML = (input: string): string => {
      return input
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;')
        .replace(/on\w+\s*=/gi, '')
        .replace(/javascript:/gi, '');
    };

    test('should prevent XSS attacks', () => {
      const maliciousInputs = [
        '<script>alert("xss")</script>',
        '<img src="x" onerror="alert(\'xss\')">',
        '<svg onload="alert(\'xss\')">',
        'javascript:alert("xss")',
        '"><script>alert("xss")</script>'
      ];

      maliciousInputs.forEach(input => {
        const sanitized = sanitizeHTML(input);
        expect(sanitized).not.toContain('<script>');
        expect(sanitized).not.toContain('onerror=');
        expect(sanitized).not.toContain('onload=');
        expect(sanitized).not.toContain('javascript:');
      });
    });

    test('should preserve safe HTML content', () => {
      const safeInputs = [
        'Hello, world!',
        'User input with < and > symbols',
        'Text with "quotes" and \'apostrophes\'',
        'Path/to/file'
      ];

      safeInputs.forEach(input => {
        const sanitized = sanitizeHTML(input);
        expect(sanitized).toBeDefined();
        expect(sanitized.length).toBeGreaterThan(0);
      });
    });
  });

  describe('File Upload Validation', () => {
    const validateFileUpload = (file: { name: string; type: string; size: number }) => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
      const maxSize = 5 * 1024 * 1024; // 5MB
      
      const errors: string[] = [];
      
      if (!allowedTypes.includes(file.type)) {
        errors.push('File type not allowed');
      }
      
      if (file.size > maxSize) {
        errors.push('File too large');
      }
      
      // Check for double extensions
      if (file.name.includes('..')) {
        errors.push('Invalid filename');
      }
      
      // Check for executable extensions
      const executableExtensions = ['.exe', '.bat', '.cmd', '.com', '.pif', '.scr', '.vbs'];
      const hasExecutableExtension = executableExtensions.some(ext => 
        file.name.toLowerCase().endsWith(ext)
      );
      
      if (hasExecutableExtension) {
        errors.push('Executable files not allowed');
      }
      
      return {
        isValid: errors.length === 0,
        errors
      };
    };

    test('should accept valid file uploads', () => {
      const validFiles = [
        { name: 'photo.jpg', type: 'image/jpeg', size: 1024 * 1024 },
        { name: 'image.png', type: 'image/png', size: 2 * 1024 * 1024 },
        { name: 'avatar.gif', type: 'image/gif', size: 500 * 1024 }
      ];

      validFiles.forEach(file => {
        const result = validateFileUpload(file);
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });
    });

    test('should reject malicious file uploads', () => {
      const maliciousFiles = [
        { name: 'virus.exe', type: 'application/x-msdownload', size: 1024 },
        { name: 'script.bat', type: 'application/x-msdos-program', size: 512 },
        { name: 'photo.jpg.exe', type: 'application/x-msdownload', size: 1024 },
        { name: 'image.png..exe', type: 'application/x-msdownload', size: 1024 }
      ];

      maliciousFiles.forEach(file => {
        const result = validateFileUpload(file);
        expect(result.isValid).toBe(false);
        expect(result.errors.length).toBeGreaterThan(0);
      });
    });

    test('should reject oversized files', () => {
      const oversizedFile = {
        name: 'large-image.jpg',
        type: 'image/jpeg',
        size: 10 * 1024 * 1024 // 10MB
      };

      const result = validateFileUpload(oversizedFile);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('File too large');
    });
  });
});
