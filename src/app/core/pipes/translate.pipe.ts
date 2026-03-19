import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'translate',
  standalone: true,
})
export class TranslatePipe implements PipeTransform {
  transform(value: string, defaultValue?: string): string {
    return defaultValue ?? value ?? '';
  }
}
