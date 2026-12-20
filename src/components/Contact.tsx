import { Mail, Globe, ExternalLink } from 'lucide-react';

const Contact = () => {
    return (
        <footer className="contact">
            <div className="contact-item">
                <Mail size={14} aria-hidden="true" />
                <strong>Email:</strong>
                <a href="mailto:carlosmorenomartindev@gmail.com">
                    carlosmorenomartindev@gmail.com
                </a>
            </div>
            <div className="contact-item">
                <ExternalLink size={14} aria-hidden="true" />
                <strong>GitHub:</strong>
                <a
                    href="https://github.com/carlosmorenodev"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    carlosmorenodev
                </a>
            </div>
            <div className="contact-item">
                <Globe size={14} aria-hidden="true" />
                <strong>Portfolio:</strong>
                <a
                    href="https://carlosmorenodev.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    carlosmorenodev.vercel.app
                </a>
            </div>
            <div className="contact-item">
                <ExternalLink size={14} aria-hidden="true" />
                <strong>LinkedIn:</strong>
                <a
                    href="https://www.linkedin.com/in/carlosmorenomartindev/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    carlosmorenomartindev
                </a>
            </div>
        </footer>
    );
};

export default Contact;
