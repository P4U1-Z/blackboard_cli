#!/usr/bin/env node
import { Command } from 'commander';
import { login } from './src/commands/login.js';
import { logout } from './src/commands/logout.js';
import { courses } from './src/commands/courses.js';
import { grades } from './src/commands/grades.js';
import { materials } from './src/commands/materials.js';
import { assignments } from './src/commands/assignments.js';
import { announcements } from './src/commands/announcements.js';
import { inspect } from './src/commands/inspect.js';

const program = new Command();

program
  .name('blackboard_cli')
  .description('CLI for Kozminski University Blackboard');

program
  .command('login')
  .description('Sign in via Kozminski SSO and save the session')
  .action(login);

program
  .command('logout')
  .description('Clear the saved session')
  .action(logout);

program
  .command('courses')
  .description('List your enrolled courses')
  .action(courses);

program
  .command('grades')
  .description('Show grades across all your courses')
  .action(grades);

program
  .command('materials <courseId>')
  .description('List (or download) course materials')
  .option('-d, --download <dir>', 'download files into this directory instead of listing them')
  .action((courseId, options) => materials(courseId, options));

program
  .command('assignments')
  .description('Show upcoming assignments and deadlines')
  .action(assignments);

program
  .command('announcements')
  .description('Show your activity stream / announcements')
  .action(announcements);

program
  .command('inspect <path>')
  .description('Debug helper: dump a logged-in page\'s HTML + screenshot (e.g. /ultra/course)')
  .action(inspect);

program.parseAsync(process.argv);
