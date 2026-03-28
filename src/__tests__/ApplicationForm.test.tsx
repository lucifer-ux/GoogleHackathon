import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ApplicationForm } from '../components/user/ApplicationForm';
import type { CombinedExtraction } from '../components/user/DocumentUploader';

describe('ApplicationForm Component', () => {
  const mockExtractedData: CombinedExtraction = {
    panData: { name: 'John Doe', documentType: 'PAN', maskedId: 'ABCDE1234F', dob: '01/01/1990' },
    aadharData: { name: 'Johnathon Doe', documentType: 'AADHAR', maskedId: '1234-5678-9012', address: '123 Main St' }
  };

  it('1. Pre-fills form data from Aadhar (prioritized) and PAN extracted models', () => {
    // Aadhar data should take priority if both documents have a name
    const { container } = render(<ApplicationForm extractedData={mockExtractedData} onSuccess={vi.fn()} />);
    
    expect(container.querySelector('input[name="name"]')).toHaveValue('Johnathon Doe');
    expect(container.querySelector('input[name="dob"]')).toHaveValue('01/01/1990');
    expect(container.querySelector('input[name="panNumber"]')).toHaveValue('ABCDE1234F');
    expect(container.querySelector('input[name="aadharNumber"]')).toHaveValue('1234-5678-9012');
    expect(container.querySelector('textarea[name="address"]')).toHaveValue('123 Main St');
  });

  it('2. Leaves unknown fields entirely blank for manual entry by the applicant', () => {
    const { container } = render(<ApplicationForm extractedData={mockExtractedData} onSuccess={vi.fn()} />);
    
    // Non-extracted fields should be empty strings originally
    expect(container.querySelector('input[name="fatherName"]')).toHaveValue('');
    expect(container.querySelector('input[name="city"]')).toHaveValue('');
    expect(container.querySelector('input[name="accountNumber"]')).toHaveValue('');
    expect(container.querySelector('input[name="monthlyIncome"]')).toHaveValue(null);
  });

  it('3. Prevents submission if explicit user consent checkbox is not checked', () => {
    const onSuccessMock = vi.fn();
    render(<ApplicationForm extractedData={mockExtractedData} onSuccess={onSuccessMock} />);
    
    const submitBtn = screen.getByRole('button', { name: /Fetch Loan Offers/i });
    expect(submitBtn).toBeDisabled();

    // After clicking consent, button must be enabled
    const consentCheck = screen.getByRole('checkbox');
    fireEvent.click(consentCheck);
    
    expect(submitBtn).not.toBeDisabled();
  });

  it('4. Allows users to manually overwrite incorrect AI-extracted form data', () => {
    const { container } = render(<ApplicationForm extractedData={mockExtractedData} onSuccess={vi.fn()} />);
    
    const nameInput = container.querySelector('input[name="name"]')!;
    fireEvent.change(nameInput, { target: { value: 'Corrected Name' } });
    
    expect(nameInput).toHaveValue('Corrected Name');
  });

  it('5. Successfully emits comprehensive applicant profile upon valid submission', () => {
    const onSuccessMock = vi.fn();
    const { container } = render(<ApplicationForm extractedData={mockExtractedData} onSuccess={onSuccessMock} />);
    
    // Fill required manual fields
    fireEvent.change(container.querySelector('input[name="fatherName"]')!, { target: { value: 'Richard Doe' } });
    fireEvent.change(container.querySelector('select[name="employmentType"]')!, { target: { value: 'Salaried' } });
    fireEvent.change(container.querySelector('select[name="loanPurpose"]')!, { target: { value: 'Personal Use' } });
    
    // Check consent
    fireEvent.click(screen.getByRole('checkbox'));
    
    // Submit
    fireEvent.submit(screen.getByRole('button', { name: /Fetch Loan Offers/i }));
    
    // Assert the exact structure we expect emitted back to the parent orchestrated flow
    expect(onSuccessMock).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Johnathon Doe',
      panNumber: 'ABCDE1234F',
      fatherName: 'Richard Doe',
      employmentType: 'Salaried',
      loanPurpose: 'Personal Use'
    }));
  });
});
