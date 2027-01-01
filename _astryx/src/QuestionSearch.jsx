import './styles.js';
import {createRoot} from 'react-dom/client';
import {useEffect, useState} from 'react';
import {TextInput} from '@astryxdesign/core/TextInput';

function QuestionSearch({typed}) {
  const [value, setValue] = useState(typed);
  // filterQuestions is in the page itself, next to the list it filters
  useEffect(() => window.filterQuestions(value), [value]);
  return <TextInput type="search" label="Search the questions" placeholder="Try: CA fees" startIcon="search" size="lg" width="100%" value={value} onChange={setValue} hasClear autoComplete="off" />;
}

export const mount = el => {
  const typed = el.querySelector('input').value;
  createRoot(el).render(<QuestionSearch typed={typed} />);
};
