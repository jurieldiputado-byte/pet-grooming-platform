<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Availability;
use App\Models\Feedback;
use App\Models\GroomerProfile;
use App\Models\GroomingRecord;
use App\Models\Inquiry;
use App\Models\Pet;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    /**
     * Creates predictable, repeatable sample records for a localhost demo.
     * Run with: php artisan db:seed --class=DemoDataSeeder
     */
    public function run(): void
    {
        $password = Hash::make('Password123!');

        $admin = User::updateOrCreate(
            ['email' => 'admin@gmail.com'],
            ['name' => 'PawCare Administrator', 'password' => $password, 'role' => 'admin']
        );

        $groomerDetails = [
            ['name' => 'Alyssa Santos', 'email' => 'groomer1@gmail.com', 'specialization' => 'Full Grooming'],
            ['name' => 'Marco Reyes', 'email' => 'groomer2@gmail.com', 'specialization' => 'Bath and Styling'],
            ['name' => 'Jamie Cruz', 'email' => 'groomer3@gmail.com', 'specialization' => 'Nail and Coat Care'],
        ];

        $groomers = [];
        foreach ($groomerDetails as $index => $details) {
            $user = User::updateOrCreate(
                ['email' => $details['email']],
                ['name' => $details['name'], 'password' => $password, 'role' => 'groomer']
            );

            $profile = GroomerProfile::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'phone' => '09' . (171234560 + $index),
                    'specialization' => $details['specialization'],
                    'bio' => 'Friendly PawCare groomer available for scheduled grooming sessions.',
                    'is_available' => true,
                ]
            );
            $groomers[] = $profile;

            // Add one working period for every day so booking can be demonstrated.
            for ($day = 0; $day <= 6; $day++) {
                Availability::updateOrCreate(
                    [
                        'groomer_profile_id' => $profile->id,
                        'day_of_week' => $day,
                        'start_time' => '09:00:00',
                    ],
                    ['end_time' => '17:00:00', 'is_available' => true]
                );
            }
        }

        $customerNames = [
            ['name' => 'Sofia Garcia', 'email' => 'customer@gmail.com'],
            ['name' => 'Noah Dela Cruz', 'email' => 'customer2@gmail.com'],
            ['name' => 'Isabella Flores', 'email' => 'customer3@gmail.com'],
            ['name' => 'Liam Mendoza', 'email' => 'customer4@gmail.com'],
            ['name' => 'Mia Torres', 'email' => 'customer5@gmail.com'],
        ];

        $customers = [];
        foreach ($customerNames as $details) {
            $customers[] = User::updateOrCreate(
                ['email' => $details['email']],
                ['name' => $details['name'], 'password' => $password, 'role' => 'customer']
            );
        }

        $serviceData = [
            ['name' => 'Basic Bath', 'description' => 'Bath, blow dry, and light brushing.', 'price' => 250, 'duration_minutes' => 45],
            ['name' => 'Full Grooming', 'description' => 'Bath, haircut, blow dry, and finishing.', 'price' => 500, 'duration_minutes' => 90],
            ['name' => 'Haircut and Styling', 'description' => 'Breed-appropriate haircut and coat styling.', 'price' => 350, 'duration_minutes' => 60],
            ['name' => 'Nail Trimming', 'description' => 'Careful nail trimming and paw check.', 'price' => 100, 'duration_minutes' => 20],
            ['name' => 'Ear Cleaning', 'description' => 'Gentle external ear cleaning.', 'price' => 100, 'duration_minutes' => 20],
            ['name' => 'Premium Grooming', 'description' => 'Full grooming with conditioning treatment.', 'price' => 650, 'duration_minutes' => 120],
        ];

        $services = [];
        foreach ($serviceData as $data) {
            $services[] = Service::updateOrCreate(['name' => $data['name']], $data + ['is_active' => true]);
        }

        $petData = [
            ['name' => 'Max', 'species' => 'Dog', 'breed' => 'Golden Retriever', 'gender' => 'Male', 'age' => 3],
            ['name' => 'Coco', 'species' => 'Dog', 'breed' => 'Shih Tzu', 'gender' => 'Female', 'age' => 2],
            ['name' => 'Snowy', 'species' => 'Dog', 'breed' => 'Poodle', 'gender' => 'Male', 'age' => 4],
            ['name' => 'Milo', 'species' => 'Cat', 'breed' => 'Persian', 'gender' => 'Male', 'age' => 2],
            ['name' => 'Luna', 'species' => 'Dog', 'breed' => 'Pomeranian', 'gender' => 'Female', 'age' => 1],
            ['name' => 'Buddy', 'species' => 'Dog', 'breed' => 'Beagle', 'gender' => 'Male', 'age' => 5],
            ['name' => 'Bella', 'species' => 'Dog', 'breed' => 'Aspin', 'gender' => 'Female', 'age' => 3],
            ['name' => 'Oreo', 'species' => 'Cat', 'breed' => 'Domestic Shorthair', 'gender' => 'Male', 'age' => 1],
        ];

        $petsByCustomer = [];
        foreach ($petData as $index => $data) {
            $owner = $customers[$index % count($customers)];
            $pet = Pet::updateOrCreate(
                ['user_id' => $owner->id, 'name' => $data['name']],
                [
                    'species' => $data['species'],
                    'breed' => $data['breed'],
                    'gender' => $data['gender'],
                    'birth_date' => Carbon::today()->subYears($data['age'])->subMonths(2)->toDateString(),
                    'notes' => 'Demo pet profile for the PawCare presentation.',
                ]
            );
            $petsByCustomer[$owner->id][] = $pet;
        }

        // Keep demo appointments stable on repeated seeding by matching a unique demo note.
        $appointmentExamples = [
            ['customer' => 0, 'pet' => 'Max', 'service' => 'Full Grooming', 'groomer' => 0, 'offset' => -3, 'status' => 'completed', 'time' => '09:00'],
            ['customer' => 1, 'pet' => 'Coco', 'service' => 'Basic Bath', 'groomer' => 1, 'offset' => -2, 'status' => 'completed', 'time' => '10:00'],
            ['customer' => 2, 'pet' => 'Snowy', 'service' => 'Haircut and Styling', 'groomer' => 2, 'offset' => -1, 'status' => 'completed', 'time' => '11:00'],
            ['customer' => 3, 'pet' => 'Milo', 'service' => 'Basic Bath', 'groomer' => 0, 'offset' => 1, 'status' => 'confirmed', 'time' => '09:00'],
            ['customer' => 4, 'pet' => 'Luna', 'service' => 'Premium Grooming', 'groomer' => 1, 'offset' => 2, 'status' => 'pending', 'time' => '10:00'],
            ['customer' => 0, 'pet' => 'Max', 'service' => 'Nail Trimming', 'groomer' => 2, 'offset' => -1, 'status' => 'in_progress', 'time' => '13:00'],
            ['customer' => 1, 'pet' => 'Coco', 'service' => 'Ear Cleaning', 'groomer' => 0, 'offset' => 4, 'status' => 'cancelled', 'time' => '14:00'],
        ];

        foreach ($appointmentExamples as $index => $example) {
            $customer = $customers[$example['customer']];
            $pet = Pet::where('user_id', $customer->id)->where('name', $example['pet'])->first();
            $service = collect($services)->firstWhere('name', $example['service']);
            $groomer = $groomers[$example['groomer']];
            $date = Carbon::today()->addDays($example['offset']);
            $start = Carbon::createFromFormat('H:i', $example['time']);
            $end = $start->copy()->addMinutes($service->duration_minutes);

            $appointment = Appointment::updateOrCreate(
                ['notes' => 'PAWCARE-DEMO-' . ($index + 1)],
                [
                    'user_id' => $customer->id,
                    'pet_id' => $pet->id,
                    'service_id' => $service->id,
                    'groomer_profile_id' => $groomer->id,
                    'appointment_date' => $date->toDateString(),
                    'start_time' => $start->format('H:i:s'),
                    'end_time' => $end->format('H:i:s'),
                    'status' => $example['status'],
                    'total_price' => $service->price,
                    'notes' => 'PAWCARE-DEMO-' . ($index + 1),
                ]
            );

            if ($appointment->status === 'completed') {
                GroomingRecord::updateOrCreate(
                    ['appointment_id' => $appointment->id],
                    [
                        'pet_id' => $pet->id,
                        'groomer_profile_id' => $groomer->id,
                        'services_performed' => $service->name,
                        'notes' => 'Demo grooming completed. Pet was calm and cooperative.',
                        'grooming_date' => $date->toDateString(),
                    ]
                );

                Feedback::updateOrCreate(
                    ['appointment_id' => $appointment->id],
                    [
                        'user_id' => $customer->id,
                        'rating' => 5,
                        'comment' => 'Great service! My pet looks clean and happy.',
                    ]
                );
            }
        }

        Inquiry::updateOrCreate(
            ['subject' => 'Available grooming packages - demo'],
            [
                'user_id' => $customers[0]->id,
                'message' => 'Hello! Can you tell me more about your grooming packages?',
                'status' => 'answered',
                'admin_reply' => 'We offer Basic Bath, Full Grooming, and Premium Grooming packages.',
            ]
        );

        Inquiry::updateOrCreate(
            ['subject' => 'Appointment preparation - demo'],
            [
                'user_id' => $customers[1]->id,
                'message' => 'Is there anything I should prepare before my pet appointment?',
                'status' => 'open',
                'admin_reply' => null,
            ]
        );
    }
}
