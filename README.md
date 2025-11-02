# ML Startup Analyzer Frontend

A modern React frontend application for analyzing startup trends and competition using machine learning algorithms and Google Trends data.

## Features

### Phase 3: Trend Analysis (Google Trends)

- **Keyword Extraction**: Extract relevant keywords from startup pitch text
- **Google Trends Integration**: Query PyTrends API for popularity scores over time
- **Trend Scoring**: Calculate comprehensive trend scores for each startup
- **Data Caching**: Efficient caching system for improved performance
- **Visualization**: Interactive trend graphs and charts in the dashboard

### Phase 4: Competition Scoring

- **Market Analysis**: Determine market saturation and competition levels
- **Similarity Analysis**: Compare startup embeddings and keywords using cosine similarity
- **Competition Scoring**: Assign Low/Medium/High competition scores
- **Similar Startup Detection**: Identify and analyze similar companies in the market

## Technology Stack

- **Frontend**: React 18 with modern hooks
- **Styling**: Tailwind CSS with custom design system
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React for consistent iconography
- **Routing**: React Router for navigation
- **State Management**: React hooks and context
- **API Integration**: Axios with mock API support

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd ml-startup-analyzer-frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to view the application.

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm eject` - Ejects from Create React App (one-way operation)

## Project Structure

```
src/
├── components/           # React components
│   ├── Header.js        # Navigation header
│   ├── Dashboard.js     # Main dashboard
│   ├── StartupInput.js  # Startup data input form
│   ├── TrendAnalysis.js # Trend analysis interface
│   ├── CompetitionScoring.js # Competition analysis
│   ├── LoadingSpinner.js # Loading component
│   ├── ErrorBoundary.js # Error handling
│   ├── Toast.js         # Toast notifications
│   └── ToastContainer.js # Toast management
├── services/            # API services
│   ├── api.js          # Real API integration
│   └── mockAPI.js      # Mock API for development
├── hooks/              # Custom React hooks
│   └── useAPI.js       # API hooks with state management
├── App.js              # Main application component
├── App.css             # Application styles
├── index.js            # Application entry point
└── index.css           # Global styles with Tailwind
```

## API Integration

The application supports both real API integration and mock API for development:

### Mock API (Development)

- Automatically enabled in development mode
- Simulates real API responses with realistic delays
- Perfect for frontend development and testing

### Real API (Production)

- Configured to work with your ML backend
- Supports all analysis endpoints
- Includes error handling and retry logic

### Environment Configuration

Create a `.env` file in the root directory:

```env
# API Configuration
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_USE_MOCK_API=true

# Other configurations
REACT_APP_APP_NAME=ML Startup Analyzer
```

## Usage Guide

### 1. Startup Input

- Navigate to the "Startup Input" page
- Fill in your startup information including:
  - Basic details (name, industry, location)
  - Detailed description
  - Elevator pitch text
  - Relevant tags
- Submit the form to proceed to analysis

### 2. Trend Analysis

- Access the "Trend Analysis" page
- Click "Analyze Trends" to start the process
- View extracted keywords and their trend scores
- Explore interactive trend charts over time
- Review recommendations based on keyword performance

### 3. Competition Scoring

- Navigate to the "Competition Scoring" page
- Run competition analysis to identify similar startups
- Review similarity metrics and competition levels
- Analyze similar companies and their characteristics
- Get strategic recommendations for market positioning

### 4. Dashboard

- View comprehensive analysis results
- Monitor progress across all analysis phases
- Access quick actions for different analysis types
- Export results for further analysis

## Key Features

### Responsive Design

- Mobile-first approach with Tailwind CSS
- Optimized for all screen sizes
- Touch-friendly interface

### Interactive Visualizations

- Real-time trend charts using Recharts
- Interactive data exploration
- Export capabilities for charts and data

### Error Handling

- Comprehensive error boundaries
- User-friendly error messages
- Graceful fallbacks for API failures

### Performance Optimization

- Lazy loading for components
- Efficient state management
- Optimized bundle size

## Customization

### Styling

- Modify `tailwind.config.js` for theme customization
- Update `src/index.css` for global styles
- Component-specific styles in individual files

### API Endpoints

- Configure endpoints in `src/services/api.js`
- Update mock responses in `src/services/mockAPI.js`
- Modify API hooks in `src/hooks/useAPI.js`

### Components

- All components are modular and reusable
- Easy to extend with new features
- Consistent design patterns throughout

## Deployment

### Production Build

```bash
npm run build
```

### Environment Variables

Set the following environment variables for production:

```env
REACT_APP_API_URL=https://your-api-domain.com/api
REACT_APP_USE_MOCK_API=false
```

### Deployment Options

- **Netlify**: Connect your repository for automatic deployments
- **Vercel**: Deploy with zero configuration
- **AWS S3**: Upload the build folder to S3 with CloudFront
- **Docker**: Use the included Dockerfile for containerized deployment

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:

- Create an issue in the repository
- Contact the development team
- Check the documentation for common solutions

## Roadmap

### Upcoming Features

- [ ] Advanced filtering and search
- [ ] Real-time collaboration
- [ ] Advanced analytics dashboard
- [ ] Integration with more data sources
- [ ] Machine learning model insights
- [ ] Export to various formats (PDF, Excel)
- [ ] User authentication and profiles
- [ ] Team collaboration features

